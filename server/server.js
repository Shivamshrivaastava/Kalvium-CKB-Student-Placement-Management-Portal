
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import cors from "cors";
import admin from "./config/firebaseAdmin.js";

// ============================================
// 1. Initialize Express
// ============================================

const app = express();

const PORT = process.env.PORT || 10000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientDistPath = path.resolve(
  __dirname,
  "../client/dist"
);

// ============================================
// 2. Security middleware
// ============================================

app.use(
  helmet({
    crossOriginOpenerPolicy: {
      policy: "same-origin-allow-popups",
    },
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
    contentSecurityPolicy: false,
  })
);

// ============================================
// 3. CORS configuration
// ============================================

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "https://kalvium-ckb-student-placement-management-8sdp.onrender.com",
  "http://localhost:5173",
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server and same-origin requests
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, "");

      const isAllowed = allowedOrigins.some(
        (allowedOrigin) =>
          allowedOrigin.replace(/\/$/, "") === normalizedOrigin
      );

      if (isAllowed) {
        return callback(null, true);
      }

      console.error("Blocked CORS origin:", origin);

      return callback(new Error("Not allowed by CORS"));
    },

    credentials: true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// ============================================
// 4. Request parsing
// ============================================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ============================================
// 5. Health check
// ============================================

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Kalvium Portal API is running",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ============================================
// 6. Firebase health check
// ============================================

app.get("/health/firebase", async (req, res) => {
  try {
    await admin.firestore().collection("staff").limit(1).get();

    res.status(200).json({
      success: true,
      message: "Firebase connection successful",
    });
  } catch (error) {
    console.error(
      "Firebase health check failed:",
      error.message
    );

    res.status(500).json({
      success: false,
      message: "Firebase connection failed",
    });
  }
});

// ============================================
// 7. API routes
// ============================================

const { default: apiRouter } = await import("./routes/api.js");

app.use("/api", apiRouter);

// ============================================
// 8. Serve React production frontend
// ============================================

app.use(express.static(clientDistPath));

// ============================================
// 9. React SPA fallback
// ============================================

app.get("/{*path}", (req, res, next) => {
  if (
    req.path.startsWith("/api/") ||
    req.path.startsWith("/health")
  ) {
    return next();
  }

  res.sendFile(
    path.join(clientDistPath, "index.html"),
    (error) => {
      if (error) next(error);
    }
  );
});

// ============================================
// 10. Global error handler
// ============================================

app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message,
  });
});

// ============================================
// 11. Start server
// ============================================

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log("----------------------------------------");
  console.log("Kalvium Student & Placement Portal");
  console.log("----------------------------------------");
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
  console.log("Firebase Admin initialized:", admin.apps.length > 0);
  console.log("Allowed frontend origins:", allowedOrigins);
  console.log("----------------------------------------");
});

// ============================================
// 12. Handle unexpected errors
// ============================================

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);

  server.close(() => {
    process.exit(1);
  });
});

export default app;
