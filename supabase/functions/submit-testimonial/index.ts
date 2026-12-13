import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders, jsonResponse } from "../_shared/cors.ts";
import { EMAIL_REGEX, generateSecureToken, getClientIpHash, sha256Hex } from "../_shared/security.ts";
import { buildTestimonialNotificationHtml, sendTransactionalEmail } from "../_shared/email.ts";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 3;
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

Deno.serve(async (req: Request) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: getCorsHeaders(req) });
    }

    if (req.method !== "POST") {
        return jsonResponse(req, 405, { error: "Method not allowed." });
    }

    try {
        const payload = await req.json();
        const clientName = String(payload.client_name || "").trim();
        const clientEmail = String(payload.client_email || "").trim();
        const message = String(payload.message || "").trim();
        const honeypot = String(payload.website || "").trim();

        // Reject spam bots that populate the hidden honeypot field
        if (honeypot.length > 0) {
            return jsonResponse(req, 400, { error: "Submission rejected." });
        }

        if (clientName.length < 2 || clientName.length > 100) {
            return jsonResponse(req, 400, { error: "Please provide a valid name (2–100 characters)." });
        }
        if (!EMAIL_REGEX.test(clientEmail) || clientEmail.length > 160) {
            return jsonResponse(req, 400, { error: "Please provide a valid email address." });
        }
        if (message.length < 10 || message.length > 1000) {
            return jsonResponse(req, 400, { error: "Message must be between 10 and 1000 characters." });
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
            .from("testimonials")
            .select("id", { count: "exact", head: true })
            .eq("submitter_ip_hash", ipHash)
            .gte("created_at", windowStart);

        if (countError) {
            console.error("Rate limit check error:", countError);
            return jsonResponse(req, 500, { error: "Unable to verify request." });
        }

        if ((count || 0) >= RATE_LIMIT_MAX) {
            return jsonResponse(req, 429, {
                error: "Too many submissions recently. Please try again later.",
            });
        }

        // Insert testimonial in pending state
        const { data: inserted, error: insertError } = await supabase
            .from("testimonials")
            .insert({
                client_name: clientName,
                client_email: clientEmail,
                message,
                status: "pending",
                submitter_ip_hash: ipHash,
            })
            .select("id, created_at")
            .single();

        if (insertError || !inserted) {
            console.error("Insert testimonial error:", insertError);
            return jsonResponse(req, 500, { error: "Failed to save testimonial." });
        }

        // Generate single-use, expiring approve and reject tokens
        const rawApproveToken = generateSecureToken(32);
        const rawRejectToken = generateSecureToken(32);
        const approveHash = await sha256Hex(rawApproveToken);
        const rejectHash = await sha256Hex(rawRejectToken);
        const expiresAt = new Date(Date.now() + TOKEN_TTL_MS).toISOString();

        const { error: tokenError } = await supabase.from("testimonial_moderation_tokens").insert([
            {
                testimonial_id: inserted.id,
                action: "approve",
                token_hash: approveHash,
                expires_at: expiresAt,
            },
            {
                testimonial_id: inserted.id,
                action: "reject",
                token_hash: rejectHash,
                expires_at: expiresAt,
            },
        ]);

        if (tokenError) {
            await supabase.from("testimonials").delete().eq("id", inserted.id);
            console.error("Token insert error:", tokenError);
            return jsonResponse(req, 500, { error: "Failed to initialize moderation tokens." });
        }

        const siteUrl = (Deno.env.get("SITE_URL") || "https://omar-said-portfolio.vercel.app").replace(/\/$/, "");
        const ownerEmail = Deno.env.get("OWNER_EMAIL") || "os631496@gmail.com";
        const approveUrl = `${siteUrl}/moderate-testimonial.html?token=${encodeURIComponent(rawApproveToken)}&action=approve`;
        const rejectUrl = `${siteUrl}/moderate-testimonial.html?token=${encodeURIComponent(rawRejectToken)}&action=reject`;

        try {
            await sendTransactionalEmail({
                to: ownerEmail,
                subject: `New Portfolio Testimonial from ${clientName}`,
                html: buildTestimonialNotificationHtml({
                    clientName,
                    clientEmail,
                    message,
                    createdAt: inserted.created_at,
                    approveUrl,
                    rejectUrl,
                }),
            });
        } catch (emailErr) {
            // Roll back pending record so no un-notified submission is left behind
            await supabase.from("testimonials").delete().eq("id", inserted.id);
            const errMsg = emailErr instanceof Error ? emailErr.message : String(emailErr);
            console.error("Notification email error:", errMsg);
            const isMissingConfig = errMsg.indexOf("RESEND_API_KEY") !== -1;
            return jsonResponse(req, isMissingConfig ? 503 : 502, {
                error: isMissingConfig
                    ? "Email notification service is not configured on the server."
                    : "Notification email could not be delivered. Please try again shortly.",
            });
        }

        return jsonResponse(req, 201, {
            success: true,
            message: "Testimonial submitted for review.",
        });
    } catch (err) {
        console.error("Unhandled submit-testimonial error:", err);
        return jsonResponse(req, 400, { error: "Invalid request payload." });
    }
});
