import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const defaultSupabaseUrl = "https://txyibfxvbwmncondtcdw.supabase.co";

function json(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const requestHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
      if (new URL(origin).host.toLowerCase() !== requestHost?.toLowerCase()) {
        return json("Invalid request origin.", 403);
      }
    } catch {
      return json("Invalid request origin.", 403);
    }
  }

  const email = request.cookies.get("sf_pending_email")?.value;
  if (!email) {
    return json("Request a new email code first.", 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json("Enter the 6-digit code from your email.", 400);
  }
  const token = typeof body === "object" && body !== null && "token" in body && typeof body.token === "string"
    ? body.token.trim()
    : "";
  if (!/^\d{6}$/.test(token)) {
    return json("Enter the 6-digit code from your email.", 400);
  }

  const apiKey = process.env.SITEFORENSIC_SUPABASE_ANON_KEY;
  if (!apiKey) {
    return json("Email sign-in is not configured on this server.", 503);
  }

  const supabaseUrl = process.env.SITEFORENSIC_SUPABASE_URL || defaultSupabaseUrl;
  try {
    const upstream = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
      },
      body: JSON.stringify({ email, token, type: "signup", gotrue_meta_security: {} }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    let result: unknown;
    try {
      result = await upstream.json();
    } catch {
      return json("The authentication service returned an invalid response. Please try again.", 502);
    }
    const data = typeof result === "object" && result !== null ? result as Record<string, unknown> : {};

    if (!upstream.ok) {
      const detail = [data.msg, data.message, data.error_description].find(
        (value): value is string => typeof value === "string" && value.length > 0,
      );
      return json(upstream.status === 429 ? "Too many attempts. Please try again later." : detail || "The code is invalid or expired. Request a new code and try again.", upstream.status);
    }

    if (typeof data.access_token !== "string" || typeof data.refresh_token !== "string") {
      return json("Verification succeeded, but no session was returned. Please try again.", 502);
    }

    const expiresIn = typeof data.expires_in === "number" && Number.isFinite(data.expires_in)
      ? Math.max(1, Math.min(Math.floor(data.expires_in), 86400))
      : 3600;
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
    };
    const response = NextResponse.json(
      { ok: true, email, message: "Email verified. You're signed in." },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set("sf_access_token", data.access_token, { ...cookieOptions, maxAge: expiresIn });
    response.cookies.set("sf_refresh_token", data.refresh_token, { ...cookieOptions, maxAge: 30 * 24 * 60 * 60 });
    response.cookies.set("sf_pending_email", "", { ...cookieOptions, path: "/api/auth", maxAge: 0 });
    response.cookies.set("sf_pkce_verifier", "", { ...cookieOptions, maxAge: 0 });
    return response;
  } catch {
    return json("The authentication service is unavailable. Please try again.", 502);
  }
}
