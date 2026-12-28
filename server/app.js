import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";
import api from "./routes/api.js";

const app = express();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Security headers
app.use(
  helmet({
    crossOriginOpenerPolicy: {
      policy: "same-origin-allow-popups",
    },
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
    contentSecurityPolicy: false,
  }),
);

// CORS configuration
app.use(
  cors({
    origin: (origin, cb) => {
      const allowed = (process.env.FRONTEND_URL || "")
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

      if (
        !origin ||
        !allowed.length ||
        allowed.includes(origin) ||
        process.env.NODE_ENV !== "production"
      ) {
        return cb(null, true);
      }

      cb(new Error("Origin not allowed"));
    },
    credentials: true,
  }),
);

// Request body parsing
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// HTTP request logging
app.use(morgan("combined"));

// API rate limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

// API routes
app.use("/api", api);

// Frontend production build
const dist = path.resolve(__dirname, "../client/dist");

app.use(express.static(dist));

// React Router fallback
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return next();
  }

  res.sendFile(path.join(dist, "index.html"), (err) => {
    if (err) next(err);
  });
});

// Centralized error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || (err.name === "ZodError" ? 400 : 500);

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message:
      status >= 500 ? "An unexpected server error occurred" : err.message,
    data: null,
    ...(err.name === "ZodError" ? { issues: err.issues } : {}),
  });
});

export default app;
