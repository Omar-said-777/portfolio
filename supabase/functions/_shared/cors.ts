function normalizeOrigin(value: string): string {
    return value.trim().replace(/\/+$/, "");
}

function isLocalDevOrigin(origin: string): boolean {
    return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

export function getCorsHeaders(req: Request): Record<string, string> {
    const siteUrl = normalizeOrigin(Deno.env.get("SITE_URL") || "");
    const extraOrigins = (Deno.env.get("ALLOWED_ORIGINS") || "")
        .split(",")
        .map(normalizeOrigin)
        .filter(Boolean);

    const requestOrigin = normalizeOrigin(req.headers.get("origin") || "");

    let allowOrigin = "*";
    if (siteUrl || extraOrigins.length > 0) {
        const allowList = [siteUrl, ...extraOrigins].filter(Boolean);
        if (requestOrigin && (allowList.includes(requestOrigin) || isLocalDevOrigin(requestOrigin))) {
            allowOrigin = requestOrigin;
        } else {
            allowOrigin = siteUrl || allowList[0];
        }
    } else if (requestOrigin) {
        allowOrigin = requestOrigin;
    }

    return {
        "Access-Control-Allow-Origin": allowOrigin,
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Vary": "Origin",
    };
}

export function jsonResponse(
    req: Request,
    status: number,
    payload: Record<string, unknown>
): Response {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            ...getCorsHeaders(req),
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
        },
    });
}
