import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEnvFile } from "./env.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, "..");

loadEnvFile(path.join(backendRoot, ".env"));

export const config = {
  port: Number(process.env.AUTH_PORT || 4000),
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  tokenSecret: process.env.TOKEN_SECRET || "dev-only-change-me",
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  dbName: "Robox",
  usersCollectionName: "users",
};
