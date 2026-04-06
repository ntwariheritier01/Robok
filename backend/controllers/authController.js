import { createUser, findUserByEmail, toSafeUser } from "../models/userModel.js";
import { hashPassword, verifyPassword } from "../utils/password.js";
import { getBearerToken, getRequestBody, sendJson } from "../utils/http.js";
import { issueToken, verifyToken } from "../utils/token.js";

export async function register(req, res) {
  try {
    const { email = "", password = "", repeatPassword = "" } = await getRequestBody(req);
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password || !repeatPassword) {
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

    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      sendJson(res, 409, { error: "An account with that email already exists." });
      return;
    }

    const user = await createUser({
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    });

    sendJson(res, 201, {
      token: issueToken(user),
      user: toSafeUser(user),
    });
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Registration failed." });
  }
}

export async function login(req, res) {
  try {
    const { email = "", password = "" } = await getRequestBody(req);
    const normalizedEmail = email.trim().toLowerCase();
    const user = await findUserByEmail(normalizedEmail);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      sendJson(res, 401, { error: "Invalid email or password." });
      return;
    }

    sendJson(res, 200, {
      token: issueToken(user),
      user: toSafeUser(user),
    });
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Login failed." });
  }
}

export async function getCurrentUser(req, res) {
  try {
    const payload = verifyToken(getBearerToken(req));
    if (!payload?.email) {
      sendJson(res, 401, { error: "Unauthorized." });
      return;
    }

    const user = await findUserByEmail(payload.email);
    if (!user) {
      sendJson(res, 401, { error: "User not found." });
      return;
    }

    sendJson(res, 200, { user: toSafeUser(user) });
  } catch (error) {
    sendJson(res, 500, { error: error.message || "Session lookup failed." });
  }
}
