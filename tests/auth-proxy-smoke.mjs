import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { once } from "node:events";

const captured = [];
let requestCount = 0;
const upstream = createServer(async (request, response) => {
  requestCount++;
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  const entry = {
    url: request.url,
    apikey: request.headers.apikey,
    payload: JSON.parse(Buffer.concat(chunks).toString("utf8")),
  };
  captured.push(entry);
  if (request.url === "/auth/v1/verify") {
    if (entry.payload.token === "123456") {
      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ access_token: "mock-access-token", refresh_token: "mock-refresh-token", expires_in: 3600 }));
    } else {
      response.writeHead(403, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ code: "otp_expired", msg: "Token has expired or is invalid" }));
    }
    return;
  }
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(JSON.stringify({ id: "mock-user" }));
});
upstream.listen(0, "127.0.0.1");
await once(upstream, "listening");
const upstreamPort = upstream.address().port;
const appPort = 31991;
const appOrigin = `http://127.0.0.1:${appPort}`;
const nextBin = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const app = spawn(process.execPath, [nextBin, "start", "--hostname", "127.0.0.1", "--port", String(appPort)], {
  cwd: fileURLToPath(new URL("..", import.meta.url)),
  env: {
    ...process.env,
    SITEFORENSIC_SUPABASE_URL: `http://127.0.0.1:${upstreamPort}`,
    SITEFORENSIC_SUPABASE_ANON_KEY: "mock-publishable-key",
    SITEFORENSIC_AUTH_REDIRECT_URL: "https://siteforensic.tech/auth/callback",
  },
  stdio: "ignore",
});

try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      const response = await fetch(appOrigin);
      if (response.ok) { ready = true; break; }
    } catch { /* Wait for Next.js to start. */ }
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  assert.ok(ready, "Next.js server did not start");

  const response = await fetch(`${appOrigin}/api/auth/email-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: appOrigin },
    body: JSON.stringify({ email: "qa@example.test" }),
  });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ok, true);
  assert.equal(requestCount, 1);
  assert.equal(captured[0].apikey, "mock-publishable-key");
  assert.equal(captured[0].url, "/auth/v1/signup?redirect_to=https%3A%2F%2Fsiteforensic.tech%2Fauth%2Fcallback");
  assert.deepEqual(Object.keys(captured[0].payload), ["email", "password", "data", "gotrue_meta_security", "code_challenge", "code_challenge_method"]);
  assert.equal(captured[0].payload.email, "qa@example.test");
  assert.ok(captured[0].payload.password.length >= 40);
  assert.deepEqual(captured[0].payload.data, { email_confirm_method: "otp", has_password: false });
  assert.deepEqual(captured[0].payload.gotrue_meta_security, {});
  assert.equal(captured[0].payload.code_challenge_method, "s256");
  const signupCookies = response.headers.getSetCookie();
  const verifier = signupCookies.find(cookie => cookie.startsWith("sf_pkce_verifier="))?.match(/sf_pkce_verifier=([^;]+)/)?.[1];
  assert.ok(verifier, "PKCE verifier cookie missing");
  assert.ok(signupCookies.every(cookie => cookie.includes("HttpOnly")));
  assert.equal(createHash("sha256").update(verifier).digest("base64url"), captured[0].payload.code_challenge);
  assert.ok(signupCookies.some(cookie => cookie.startsWith("sf_pending_email=")));
  const cookieHeader = signupCookies.map(cookie => cookie.split(";")[0]).join("; ");

  const missingSend = await fetch(`${appOrigin}/api/auth/verify-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: appOrigin },
    body: JSON.stringify({ token: "123456" }),
  });
  assert.equal(missingSend.status, 400);
  assert.match((await missingSend.json()).message, /request a new email code/i);
  assert.equal(requestCount, 1);

  const malformedCode = await fetch(`${appOrigin}/api/auth/verify-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: appOrigin, Cookie: cookieHeader },
    body: JSON.stringify({ token: "123" }),
  });
  assert.equal(malformedCode.status, 400);
  assert.equal(requestCount, 1);

  const rejected = await fetch(`${appOrigin}/api/auth/verify-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: appOrigin, Cookie: cookieHeader },
    body: JSON.stringify({ token: "654321", email: "other@example.test" }),
  });
  assert.equal(rejected.status, 403);
  assert.match((await rejected.json()).message, /expired or is invalid/i);
  assert.equal(captured[1].url, "/auth/v1/verify");
  assert.equal(captured[1].apikey, "mock-publishable-key");
  assert.deepEqual(captured[1].payload, { email: "qa@example.test", token: "654321", type: "signup", gotrue_meta_security: {} });

  const verified = await fetch(`${appOrigin}/api/auth/verify-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: appOrigin, Cookie: cookieHeader },
    body: JSON.stringify({ token: "123456", email: "other@example.test" }),
  });
  assert.equal(verified.status, 200);
  const verifiedBody = await verified.json();
  assert.deepEqual(verifiedBody, { ok: true, email: "qa@example.test", message: "Email verified. You're signed in." });
  assert.equal(captured[2].url, "/auth/v1/verify");
  assert.deepEqual(captured[2].payload, { email: "qa@example.test", token: "123456", type: "signup", gotrue_meta_security: {} });
  const verifiedCookies = verified.headers.getSetCookie();
  assert.ok(verifiedCookies.some(cookie => cookie.startsWith("sf_access_token=mock-access-token") && cookie.includes("HttpOnly")));
  assert.ok(verifiedCookies.some(cookie => cookie.startsWith("sf_refresh_token=mock-refresh-token") && cookie.includes("HttpOnly")));
  assert.ok(verifiedCookies.some(cookie => cookie.startsWith("sf_pending_email=") && cookie.includes("Max-Age=0")));
  assert.ok(!JSON.stringify(verifiedBody).includes("mock-access-token"));
  assert.ok(!JSON.stringify(verifiedBody).includes("mock-refresh-token"));

  const invalid = await fetch(`${appOrigin}/api/auth/email-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: appOrigin },
    body: JSON.stringify({ email: "invalid" }),
  });
  assert.equal(invalid.status, 400);
  assert.equal(requestCount, 3);
  process.stdout.write("Auth proxy smoke test passed.\n");
} finally {
  app.kill();
  upstream.close();
}
