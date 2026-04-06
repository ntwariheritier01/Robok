import http from "node:http";
import { config } from "./config/index.js";
import { connectToDatabase } from "./db/mongo.js";
import { handleAuthRoutes, handleNotFound } from "./routes/authRoutes.js";
import { handleCors } from "./utils/http.js";

export async function createApp() {
  await connectToDatabase();

  return http.createServer(async (req, res) => {
    if (handleCors(req, res)) {
      return;
    }

    const url = new URL(req.url || "/", `http://localhost:${config.port}`);
    const handled = await handleAuthRoutes(req, res, url);

    if (!handled) {
      handleNotFound(res);
    }
  });
}
