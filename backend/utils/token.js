import { createHmac, timingSafeEqual } from "node:crypto";
import { config } from "../config/index.js";

export function signToken(payload) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", config.tokenSecret)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifyToken(token) {
  if (!token) {
    return null;
  }

  const [payloadPart, signature] = token.split(".");
  if (!payloadPart || !signature) {
    return null;
  }

  const expected = createHmac("sha256", config.tokenSecret)
    .update(payloadPart)
    .digest("base64url");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
    if (payload.exp && Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function issueToken(user) {
  return signToken({
    sub: String(user._id),
    email: user.email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
}
