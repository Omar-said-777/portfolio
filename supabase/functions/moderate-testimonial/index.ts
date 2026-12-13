import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders, jsonResponse } from "../_shared/cors.ts";
import { sha256Hex } from "../_shared/security.ts";

Deno.serve(async (req: Request) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: getCorsHeaders(req) });
    }

    // Security requirement: never allow approval or rejection via GET requests
    if (req.method !== "POST") {
        return jsonResponse(req, 405, {
            error: "Method not allowed. Moderation must use POST confirmation.",
        });
    }

    try {
        const body = await req.json();
        const rawToken = String(body.token || "").trim();
        const action = String(body.action || "").trim().toLowerCase();
        const mode = String(body.mode || "verify").trim().toLowerCase();

        if (!rawToken || (action !== "approve" && action !== "reject")) {
            return jsonResponse(req, 400, { error: "Invalid moderation token or action." });
        }

        if (mode !== "verify" && mode !== "confirm") {
            return jsonResponse(req, 400, { error: "Invalid moderation mode." });
        }

        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        if (!supabaseUrl || !serviceRoleKey) {
            return jsonResponse(req, 500, { error: "Server environment is misconfigured." });
        }

        const supabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false, autoRefreshToken: false },
        });

        const tokenHash = await sha256Hex(rawToken);

        const { data: tokenRow, error: tokenErr } = await supabase
            .from("testimonial_moderation_tokens")
            .select("id, testimonial_id, action, expires_at, used_at")
            .eq("token_hash", tokenHash)
            .maybeSingle();

        if (tokenErr || !tokenRow) {
            return jsonResponse(req, 404, { error: "Moderation token not found or invalid." });
        }

        if (tokenRow.action !== action) {
            return jsonResponse(req, 400, { error: "Token action mismatch." });
        }

        if (tokenRow.used_at !== null) {
            return jsonResponse(req, 410, { error: "This moderation token has already been used." });
        }

        if (new Date(tokenRow.expires_at).getTime() <= Date.now()) {
            return jsonResponse(req, 410, { error: "This moderation token has expired." });
        }

        const { data: testimonial, error: testErr } = await supabase
            .from("testimonials")
            .select("id, client_name, client_email, message, status, created_at")
            .eq("id", tokenRow.testimonial_id)
            .single();

        if (testErr || !testimonial) {
            return jsonResponse(req, 404, { error: "Associated testimonial was not found." });
        }

        if (testimonial.status !== "pending") {
            return jsonResponse(req, 409, {
                error: `This testimonial has already been ${testimonial.status}.`,
            });
        }

        if (mode === "verify") {
            return jsonResponse(req, 200, {
                valid: true,
                action,
                testimonial: {
                    client_name: testimonial.client_name,
                    client_email: testimonial.client_email,
                    message: testimonial.message,
                    created_at: testimonial.created_at,
                },
            });
        }

        // Mode: confirm -> Atomically consume all tokens for this testimonial first
        const nowIso = new Date().toISOString();
        const { data: consumedTokens, error: consumeErr } = await supabase
            .from("testimonial_moderation_tokens")
            .update({ used_at: nowIso })
            .eq("testimonial_id", testimonial.id)
            .is("used_at", null)
            .select("id");

        if (consumeErr || !consumedTokens || consumedTokens.length === 0) {
            return jsonResponse(req, 409, {
                error: "This testimonial was already moderated by another request.",
            });
        }

        const nextStatus = action === "approve" ? "approved" : "rejected";
        const { error: updateErr } = await supabase
            .from("testimonials")
            .update({
                status: nextStatus,
                reviewed_at: nowIso,
            })
            .eq("id", testimonial.id)
            .eq("status", "pending");

        if (updateErr) {
            console.error("Failed to update testimonial status:", updateErr);
            return jsonResponse(req, 500, { error: "Failed to update testimonial status." });
        }

        return jsonResponse(req, 200, {
            success: true,
            status: nextStatus,
        });
    } catch (err) {
        console.error("Unhandled moderate-testimonial error:", err);
        return jsonResponse(req, 400, { error: "Invalid request payload." });
    }
});
