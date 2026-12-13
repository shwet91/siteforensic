import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { once } from "node:events";

let captured;
let requestCount = 0;
const upstream = createServer(async (request, response) => {
  requestCount++;
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  captured = {
    url: request.url,
    apikey: request.headers.apikey,
    payload: JSON.parse(Buffer.concat(chunks).toString("utf8")),
  };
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
  assert.equal(captured.apikey, "mock-publishable-key");
  assert.equal(captured.url, "/auth/v1/signup?redirect_to=https%3A%2F%2Fsiteforensic.tech%2Fauth%2Fcallback");
  assert.deepEqual(Object.keys(captured.payload), ["email", "password", "data", "gotrue_meta_security", "code_challenge", "code_challenge_method"]);
  assert.equal(captured.payload.email, "qa@example.test");
  assert.ok(captured.payload.password.length >= 40);
  assert.deepEqual(captured.payload.data, { email_confirm_method: "otp", has_password: false });
  assert.deepEqual(captured.payload.gotrue_meta_security, {});
  assert.equal(captured.payload.code_challenge_method, "s256");
  const cookie = response.headers.get("set-cookie") || "";
  const verifier = cookie.match(/sf_pkce_verifier=([^;]+)/)?.[1];
  assert.ok(verifier, "PKCE verifier cookie missing");
  assert.ok(cookie.includes("HttpOnly"));
  assert.equal(createHash("sha256").update(verifier).digest("base64url"), captured.payload.code_challenge);

  const invalid = await fetch(`${appOrigin}/api/auth/email-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: appOrigin },
    body: JSON.stringify({ email: "invalid" }),
  });
  assert.equal(invalid.status, 400);
  assert.equal(requestCount, 1);
  process.stdout.write("Auth proxy smoke test passed.\n");
} finally {
  app.kill();
  upstream.close();
}
