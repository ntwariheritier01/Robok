import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import https from "node:https";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "data");
const usersFile = path.join(dataDir, "users.json");

const PORT = Number(process.env.AUTH_PORT || 4000);
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const TOKEN_SECRET = process.env.TOKEN_SECRET || "dev-only-change-me";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const GOOGLE_CALLBACK_URL =
  process.env.GOOGLE_CALLBACK_URL || `http://localhost:${PORT}/api/auth/google/callback`;
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID || "";
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET || "";
const GITHUB_CALLBACK_URL =
  process.env.GITHUB_CALLBACK_URL || `http://localhost:${PORT}/api/auth/github/callback`;

const oauthStates = new Map();

ensureDataStore();

function ensureDataStore() {
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  if (!existsSync(usersFile)) {
    writeFileSync(usersFile, JSON.stringify({ users: [] }, null, 2));
  }
}

function readUsers() {
  const raw = readFileSync(usersFile, "utf8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed.users) ? parsed.users : [];
}

function writeUsers(users) {
  writeFileSync(usersFile, JSON.stringify({ users }, null, 2));
}

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = stored.split(":");
  if (!salt || !originalHash) {
    return false;
  }

  const computed = scryptSync(password, salt, 64);
  const original = Buffer.from(originalHash, "hex");
  return original.length === computed.length && timingSafeEqual(original, computed);
}

function signToken(payload) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", TOKEN_SECRET).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${signature}`;
}

function verifyToken(token) {
  if (!token) {
    return null;
  }

  const [payloadPart, signature] = token.split(".");
  if (!payloadPart || !signature) {
    return null;
  }

  const expected = createHmac("sha256", TOKEN_SECRET).update(payloadPart).digest("base64url");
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

function issueAuthToken(user) {
  return signToken({
    sub: user.id,
    email: user.email,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
}

function getSafeUser(user) {
  return {
    id: user.id,
    email: user.email,
    provider: user.provider || "local",
    createdAt: user.createdAt,
  };
}

function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
      if (body.length > 1_000_000) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": FRONTEND_URL,
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  res.end(JSON.stringify(payload));
}

function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

function extractToken(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

function findUserByEmail(email) {
  return readUsers().find((user) => user.email.toLowerCase() === email.toLowerCase());
}

function findUserById(id) {
  return readUsers().find((user) => user.id === id);
}

function saveUser(user) {
  const users = readUsers();
  users.push(user);
  writeUsers(users);
}

function updateOrCreateOAuthUser({ email, provider, providerId }) {
  const users = readUsers();
  const existing = users.find((user) => user.email.toLowerCase() === email.toLowerCase());

  if (existing) {
    existing.provider = provider;
    existing.providerId = providerId;
    writeUsers(users);
    return existing;
  }

  const newUser = {
    id: randomBytes(12).toString("hex"),
    email,
    provider,
    providerId,
    passwordHash: "",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);
  return newUser;
}

function buildFrontendRedirect(params) {
  const url = new URL("/auth/callback", FRONTEND_URL);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return url.toString();
}

function startOAuth(provider) {
  const state = randomBytes(16).toString("hex");
  oauthStates.set(state, { provider, createdAt: Date.now() });
  return state;
}

function consumeOAuthState(state, provider) {
  const payload = oauthStates.get(state);
  oauthStates.delete(state);
  return payload && payload.provider === provider ? payload : null;
}

function postForm(url, payload, headers = {}) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const body = new URLSearchParams(payload).toString();

    const req = https.request(
      {
        hostname: target.hostname,
        path: `${target.pathname}${target.search}`,
        method: "POST",
        port: target.port || 443,
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": Buffer.byteLength(body),
          Accept: "application/json",
          ...headers,
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk.toString();
        });
        res.on("end", () => {
          try {
            resolve(data ? JSON.parse(data) : {});
          } catch {
            reject(new Error("Invalid OAuth response"));
          }
        });
      },
    );

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

function getJson(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);

    const req = https.request(
      {
        hostname: target.hostname,
        path: `${target.pathname}${target.search}`,
        method: "GET",
        port: target.port || 443,
        headers: {
          Accept: "application/json",
          "User-Agent": "robok-auth",
          ...headers,
        },
      },
      (res) => {
        let data = "";
        res.on("data", (chunk) => {
          data += chunk.toString();
        });
        res.on("end", () => {
          try {
            resolve(data ? JSON.parse(data) : {});
          } catch {
            reject(new Error("Invalid OAuth response"));
          }
        });
      },
    );

    req.on("error", reject);
    req.end();
  });
}

async function handleGoogleCallback(code, state, res) {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    redirect(res, buildFrontendRedirect({ error: "Google auth is not configured yet." }));
    return;
  }

  if (!consumeOAuthState(state, "google")) {
    redirect(res, buildFrontendRedirect({ error: "Google login state is invalid." }));
    return;
  }

  try {
    const tokenData = await postForm("https://oauth2.googleapis.com/token", {
      code,
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      redirect_uri: GOOGLE_CALLBACK_URL,
      grant_type: "authorization_code",
    });

    const profile = await getJson("https://www.googleapis.com/oauth2/v2/userinfo", {
      Authorization: `Bearer ${tokenData.access_token}`,
    });

    if (!profile.email) {
      redirect(res, buildFrontendRedirect({ error: "Google account email was not returned." }));
      return;
    }

    const user = updateOrCreateOAuthUser({
      email: profile.email,
      provider: "google",
      providerId: profile.id || profile.email,
    });

    redirect(res, buildFrontendRedirect({ token: issueAuthToken(user) }));
  } catch {
    redirect(res, buildFrontendRedirect({ error: "Google login failed." }));
  }
}

async function handleGitHubCallback(code, state, res) {
  if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
    redirect(res, buildFrontendRedirect({ error: "GitHub auth is not configured yet." }));
    return;
  }

  if (!consumeOAuthState(state, "github")) {
    redirect(res, buildFrontendRedirect({ error: "GitHub login state is invalid." }));
    return;
  }

  try {
    const tokenData = await postForm(
      "https://github.com/login/oauth/access_token",
      {
        code,
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        redirect_uri: GITHUB_CALLBACK_URL,
      },
      { Accept: "application/json" },
    );

    const profile = await getJson("https://api.github.com/user", {
      Authorization: `Bearer ${tokenData.access_token}`,
    });

    let email = profile.email;
    if (!email) {
      const emails = await getJson("https://api.github.com/user/emails", {
        Authorization: `Bearer ${tokenData.access_token}`,
      });
      const primary = Array.isArray(emails) ? emails.find((item) => item.primary) || emails[0] : null;
      email = primary?.email || "";
    }

    if (!email) {
      redirect(res, buildFrontendRedirect({ error: "GitHub account email was not returned." }));
      return;
    }

    const user = updateOrCreateOAuthUser({
      email,
      provider: "github",
      providerId: String(profile.id || email),
    });

    redirect(res, buildFrontendRedirect({ token: issueAuthToken(user) }));
  } catch {
    redirect(res, buildFrontendRedirect({ error: "GitHub login failed." }));
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": FRONTEND_URL,
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    });
    res.end();
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/register") {
    try {
      const { email = "", password = "", repeatPassword = "" } = await getRequestBody(req);

      if (!email.trim() || !password || !repeatPassword) {
        sendJson(res, 400, { error: "Email, password, and repeat password are required." });
        return;
      }

      if (password !== repeatPassword) {
        sendJson(res, 400, { error: "Passwords do not match." });
        return;
      }

      if (password.length < 8) {
        sendJson(res, 400, { error: "Password must be at least 8 characters long." });
        return;
      }

      if (findUserByEmail(email)) {
        sendJson(res, 409, { error: "An account with that email already exists." });
        return;
      }

      const user = {
        id: randomBytes(12).toString("hex"),
        email: email.trim().toLowerCase(),
        passwordHash: hashPassword(password),
        provider: "local",
        createdAt: new Date().toISOString(),
      };

      saveUser(user);
      sendJson(res, 201, { token: issueAuthToken(user), user: getSafeUser(user) });
      return;
    } catch (error) {
      sendJson(res, 400, { error: error.message || "Registration failed." });
      return;
    }
  }

  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    try {
      const { email = "", password = "" } = await getRequestBody(req);
      const user = findUserByEmail(email.trim().toLowerCase());

      if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
        sendJson(res, 401, { error: "Invalid email or password." });
        return;
      }

      sendJson(res, 200, { token: issueAuthToken(user), user: getSafeUser(user) });
      return;
    } catch (error) {
      sendJson(res, 400, { error: error.message || "Login failed." });
      return;
    }
  }

  if (req.method === "GET" && url.pathname === "/api/auth/me") {
    const payload = verifyToken(extractToken(req));
    if (!payload) {
      sendJson(res, 401, { error: "Unauthorized." });
      return;
    }

    const user = findUserById(payload.sub);
    if (!user) {
      sendJson(res, 401, { error: "User not found." });
      return;
    }

    sendJson(res, 200, { user: getSafeUser(user) });
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/google") {
    const state = startOAuth("google");
    const redirectUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    redirectUrl.searchParams.set("client_id", GOOGLE_CLIENT_ID);
    redirectUrl.searchParams.set("redirect_uri", GOOGLE_CALLBACK_URL);
    redirectUrl.searchParams.set("response_type", "code");
    redirectUrl.searchParams.set("scope", "openid email profile");
    redirectUrl.searchParams.set("state", state);
    redirect(res, redirectUrl.toString());
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/github") {
    const state = startOAuth("github");
    const redirectUrl = new URL("https://github.com/login/oauth/authorize");
    redirectUrl.searchParams.set("client_id", GITHUB_CLIENT_ID);
    redirectUrl.searchParams.set("redirect_uri", GITHUB_CALLBACK_URL);
    redirectUrl.searchParams.set("scope", "read:user user:email");
    redirectUrl.searchParams.set("state", state);
    redirect(res, redirectUrl.toString());
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/google/callback") {
    await handleGoogleCallback(url.searchParams.get("code"), url.searchParams.get("state"), res);
    return;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/github/callback") {
    await handleGitHubCallback(url.searchParams.get("code"), url.searchParams.get("state"), res);
    return;
  }

  sendJson(res, 404, { error: "Route not found." });
});

server.listen(PORT, () => {
  console.log(`Auth server running on http://localhost:${PORT}`);
});
