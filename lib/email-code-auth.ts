import { createHash, randomBytes } from "node:crypto";

export function createEmailCodeSignup(email: string) {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const password = randomBytes(32).toString("base64url");

  return {
    verifier,
    payload: {
      email,
      password,
      data: {
        email_confirm_method: "otp",
        has_password: false,
      },
      gotrue_meta_security: {},
      code_challenge: challenge,
      code_challenge_method: "s256",
    },
  };
}
