import { NextRequest, NextResponse } from "next/server";
import { createEmailCodeSignup } from "@/lib/email-code-auth";

export const runtime = "nodejs";

const defaultSupabaseUrl = "https://txyibfxvbwmncondtcdw.supabase.co";
const defaultRedirectUrl = "https://siteforensic.tech/auth/callback";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json("Enter a valid email address.", 400);
  }

  const email = typeof body === "object" && body !== null && "email" in body && typeof body.email === "string"
    ? body.email.trim()
    : "";
  if (email.length > 254 || !emailPattern.test(email)) {
    return json("Enter a valid email address.", 400);
  }

  const apiKey = process.env.SITEFORENSIC_SUPABASE_ANON_KEY;
  if (!apiKey) {
    return json("Email sign-in is not configured on this server.", 503);
  }

  const supabaseUrl = process.env.SITEFORENSIC_SUPABASE_URL || defaultSupabaseUrl;
  const redirectUrl = process.env.SITEFORENSIC_AUTH_REDIRECT_URL || defaultRedirectUrl;
  const signupUrl = `${supabaseUrl.replace(/\/$/, "")}/auth/v1/signup?redirect_to=${encodeURIComponent(redirectUrl)}`;
  const { verifier, payload } = createEmailCodeSignup(email);

  try {
    const upstream = await fetch(signupUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey,
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!upstream.ok) {
      let detail = "The verification request could not be completed.";
      try {
        const error = await upstream.json() as { msg?: string; message?: string; error_description?: string };
        detail = error.msg || error.message || error.error_description || detail;
      } catch { /* Supabase may return an empty or non-JSON error body. */ }
      return json(upstream.status === 429 ? "Too many requests. Please try again later." : detail, upstream.status);
    }

    const response = NextResponse.json(
      { ok: true, message: "Verification request accepted. Check your email for a code." },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set("sf_pkce_verifier", verifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 10 * 60,
    });
    response.cookies.set("sf_pending_email", email, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/api/auth",
      maxAge: 10 * 60,
    });
    return response;
  } catch {
    return json("The authentication service is unavailable. Please try again.", 502);
  }
}
