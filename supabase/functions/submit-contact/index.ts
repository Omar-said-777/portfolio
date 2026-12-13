import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders, jsonResponse } from "../_shared/cors.ts";
import { EMAIL_REGEX, getClientIpHash } from "../_shared/security.ts";
import { buildContactNotificationHtml, sendTransactionalEmail } from "../_shared/email.ts";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 3;

Deno.serve(async (req: Request) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: getCorsHeaders(req) });
    }

    if (req.method !== "POST") {
        return jsonResponse(req, 405, { error: "Method not allowed." });
    }

    try {
        const payload = await req.json();
        const name = String(payload.name || "").trim();
        const email = String(payload.email || "").trim();
        const subject = String(payload.subject || "").trim();
        const message = String(payload.message || "").trim();
        const honeypot = String(payload.company || "").trim();

        if (honeypot.length > 0) {
            return jsonResponse(req, 400, { error: "Submission rejected." });
        }

        if (name.length < 2 || name.length > 100) {
            return jsonResponse(req, 400, { error: "Please provide a valid name (2–100 characters)." });
        }
        if (!EMAIL_REGEX.test(email) || email.length > 160) {
            return jsonResponse(req, 400, { error: "Please provide a valid email address." });
        }
        if (subject.length < 3 || subject.length > 140) {
            return jsonResponse(req, 400, { error: "Please provide a subject (3–140 characters)." });
        }
        if (message.length < 10 || message.length > 2000) {
            return jsonResponse(req, 400, { error: "Message must be between 10 and 2000 characters." });
        }

        const supabaseUrl = Deno.env.get("SUPABASE_URL");
        const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
        if (!supabaseUrl || !serviceRoleKey) {
            return jsonResponse(req, 500, { error: "Server environment is misconfigured." });
        }

        const supabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: { persistSession: false, autoRefreshToken: false },
        });

        const ipHash = await getClientIpHash(req);
        const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();

        const { count, error: countError } = await supabase
            .from("contact_messages")
            .select("id", { count: "exact", head: true })
            .eq("submitter_ip_hash", ipHash)
            .gte("created_at", windowStart);

        if (countError) {
            console.error("Contact rate limit check error:", countError);
            return jsonResponse(req, 500, { error: "Unable to verify request." });
        }

        if ((count || 0) >= RATE_LIMIT_MAX) {
            return jsonResponse(req, 429, {
                error: "Too many messages sent recently. Please try again later.",
            });
        }

        const { data: inserted, error: insertError } = await supabase
            .from("contact_messages")
            .insert({
                name,
                email,
                subject,
                message,
                submitter_ip_hash: ipHash,
            })
            .select("id, created_at")
            .single();

        if (insertError || !inserted) {
            console.error("Insert contact message error:", insertError);
            return jsonResponse(req, 500, { error: "Failed to save contact message." });
        }

        const ownerEmail = Deno.env.get("OWNER_EMAIL") || "os631496@gmail.com";

        await sendTransactionalEmail({
            to: ownerEmail,
            subject: `[Portfolio Inquiry] ${subject}`,
            replyTo: email,
            html: buildContactNotificationHtml({
                name,
                email,
                subject,
                message,
                createdAt: inserted.created_at,
            }),
        });

        return jsonResponse(req, 201, {
            success: true,
            message: "Message sent successfully.",
        });
    } catch (err) {
        console.error("Unhandled submit-contact error:", err);
        return jsonResponse(req, 400, { error: "Invalid request payload." });
    }
});
