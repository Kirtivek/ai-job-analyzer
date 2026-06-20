const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const morgan = require("morgan");
const { env } = require("./config/env");
const { analysisRouter } = require("./routes/analysisRoutes");
const { resumeRouter } = require("./routes/resumeRoutes");
const { errorHandler, notFoundHandler } = require("./middleware/errorHandler");

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.CORS_ORIGINS.includes(origin)) return callback(null, true);
        return callback(new Error("Not allowed by CORS"));
      },
    }),
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(morgan(env.isProduction ? "combined" : "dev"));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.get("/", (req, res) => {
    res.send("Backend is running. Open the app at http://localhost:5173");
  });

  app.get("/health", (req, res) => {
    res.json({ ok: true });
  });

  app.use("/api", analysisRouter);
  app.use("/api", resumeRouter);

  // Backward compatible endpoints for the existing frontend flow.
  app.use("/", analysisRouter);
  app.use("/", resumeRouter);

  app.get("/api/dashboard", (req, res) => {
    res.json({ stats: { analyses: 0, modifiedResumes: 0, savedJobs: 0 } });
  });
  app.get("/api/analytics", (req, res) => {
    res.json({ scores: [], message: "Analytics will populate as analyses are saved." });
  });
  app.get("/api/saved-reports", (req, res) => {
    res.json({ reports: [], message: "Saved reports will appear here after database persistence is enabled." });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
