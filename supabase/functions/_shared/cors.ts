
const PRODUCTION_ORIGIN = "https://portfolio-omar-said.vercel.app";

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
    const allowList = new Set(
        [PRODUCTION_ORIGIN, siteUrl, ...extraOrigins].filter(Boolean),
    );

    const headers: Record<string, string> = {
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Vary": "Origin",
    };

    if (
        requestOrigin &&
        (allowList.has(requestOrigin) || isLocalDevOrigin(requestOrigin))
    ) {
        headers["Access-Control-Allow-Origin"] = requestOrigin;
    }

    return headers;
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
