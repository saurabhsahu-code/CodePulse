import path from "node:path";
import { pathToFileURL } from "node:url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import repositoryRoutes from "./routes/repositoryRoutes.js";

dotenv.config();

const parseAllowedOrigins = () => {
  const configured = process.env.CLIENT_ORIGIN;
  if (!configured) {
    return ["http://localhost:5173"];
  }

  return configured
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const createApp = () => {
  const app = express();
  const allowedOrigins = parseAllowedOrigins();

  app.disable("x-powered-by");

  // Basic HTTP security headers
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });

  // CORS configuration
  app.use(
    cors({
      origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins,
    })
  );

  app.use(express.json({ limit: "32kb" }));

  // Handle malformed JSON payloads cleanly
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON request body.",
      });
    }
    return next(err);
  });

  // Welcome route
  app.get("/", (req, res) => {
    res.send("Welcome to CodePulse Backend!");
  });

  // Health-check API
  app.get("/api/health", (req, res) => {
    res.status(200).json({
      success: true,
      message: "CodePulse API is running",
    });
  });

  // Repository API routes
  app.use("/api/repositories", repositoryRoutes);

  // Unknown API route handler
  app.use("/api", (req, res) => {
    res.status(404).json({
      success: false,
      message: "API endpoint not found.",
    });
  });

  return app;
};

const app = createApp();
const PORT = process.env.PORT || 5000;

const isDirectExecution =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectExecution) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CodePulse server running at http://localhost:${PORT}`);
  });
}

export default app;