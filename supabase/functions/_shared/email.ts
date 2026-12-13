import { escapeHtml } from "./security.ts";

interface SendEmailParams {
    to: string;
    subject: string;
    html: string;
    replyTo?: string;
}

export async function sendTransactionalEmail(params: SendEmailParams): Promise<void> {
    const apiKey = Deno.env.get("RESEND_API_KEY");
    const from = Deno.env.get("EMAIL_FROM") || "Omar Said Portfolio <onboarding@resend.dev>";

    if (!apiKey) {
        throw new Error("RESEND_API_KEY secret is not configured.");
    }

    const body: Record<string, unknown> = {
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
    };

    if (params.replyTo) {
        body.reply_to = params.replyTo;
    }

    const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Email delivery failed (${res.status}): ${errText}`);
    }
}

export function buildTestimonialNotificationHtml(data: {
    clientName: string;
    clientEmail: string;
    message: string;
    createdAt: string;
    approveUrl: string;
    rejectUrl: string;
}): string {
    const formattedDate = new Date(data.createdAt).toUTCString();
    return `
<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#010736;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #cfc6b1;overflow:hidden;">
    <tr>
      <td style="background:#010736;color:#ebe2cc;padding:24px 28px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#b7b09e;">Portfolio Moderation</p>
        <h1 style="margin:0;font-size:20px;font-weight:700;">New Testimonial Submitted</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 16px;font-size:14px;color:#222952;">A visitor submitted a new testimonial on your portfolio website. Review the details below:</p>

        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ebe2cc;border-radius:12px;padding:16px;margin-bottom:20px;">
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Client Name:</strong> ${escapeHtml(data.clientName)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Client Email (Private):</strong> ${escapeHtml(data.clientEmail)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Submitted On:</strong> ${escapeHtml(formattedDate)}</td></tr>
        </table>

        <div style="border-left:3px solid #010736;padding:12px 16px;background:#f9f7f2;border-radius:0 10px 10px 0;margin-bottom:24px;">
          <p style="margin:0;font-size:15px;line-height:1.6;color:#010736;">${escapeHtml(data.message).replace(/\n/g, "<br/>")}</p>
        </div>

        <table role="presentation" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding-right:12px;">
              <a href="${escapeHtml(data.approveUrl)}" style="display:inline-block;padding:12px 22px;background:#010736;color:#ebe2cc;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:0.5px;">
                APPROVE TESTIMONIAL
              </a>
            </td>
            <td>
              <a href="${escapeHtml(data.rejectUrl)}" style="display:inline-block;padding:12px 22px;background:#ffffff;color:#7f1d1d;border:1px solid #b91c1c;text-decoration:none;border-radius:999px;font-size:13px;font-weight:700;letter-spacing:0.5px;">
                REJECT TESTIMONIAL
              </a>
            </td>
          </tr>
        </table>

        <p style="margin:24px 0 0;font-size:12px;color:#464c6e;">
          Clicking either button opens a secure confirmation page. These single-use tokens expire in 7 days.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildContactNotificationHtml(data: {
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
}): string {
    const formattedDate = new Date(data.createdAt).toUTCString();
    return `
<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;color:#010736;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;border:1px solid #cfc6b1;overflow:hidden;">
    <tr>
      <td style="background:#010736;color:#ebe2cc;padding:24px 28px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#b7b09e;">Portfolio Inquiry</p>
        <h1 style="margin:0;font-size:20px;font-weight:700;">New Contact Message</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ebe2cc;border-radius:12px;padding:16px;margin-bottom:20px;">
          <tr><td style="padding:4px 0;font-size:13px;"><strong>From:</strong> ${escapeHtml(data.name)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Email:</strong> ${escapeHtml(data.email)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Subject:</strong> ${escapeHtml(data.subject)}</td></tr>
          <tr><td style="padding:4px 0;font-size:13px;"><strong>Date:</strong> ${escapeHtml(formattedDate)}</td></tr>
        </table>
        <div style="border-left:3px solid #010736;padding:12px 16px;background:#f9f7f2;border-radius:0 10px 10px 0;">
          <p style="margin:0;font-size:15px;line-height:1.6;color:#010736;">${escapeHtml(data.message).replace(/\n/g, "<br/>")}</p>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
