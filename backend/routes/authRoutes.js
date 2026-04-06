import { getCurrentUser, login, register } from "../controllers/authController.js";
import { sendJson } from "../utils/http.js";

export async function handleAuthRoutes(req, res, url) {
  if (req.method === "POST" && url.pathname === "/api/auth/register") {
    await register(req, res);
    return true;
  }

  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    await login(req, res);
    return true;
  }

  if (req.method === "GET" && url.pathname === "/api/auth/me") {
    await getCurrentUser(req, res);
    return true;
  }

  return false;
}

export function handleNotFound(res) {
  sendJson(res, 404, { error: "Route not found." });
}
