import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env, validateEnv, connectDatabase, corsOptions } from "./config";
import { errorHandler, notFoundHandler, globalLimiter } from "./middleware";
import { logger } from "./utils";
import routes from "./routes";

// Validate environment variables
validateEnv();

// Create Express app
const app = express();

// Trust proxy (for rate limiting behind reverse proxy)
app.set("trust proxy", 1);

// Security middleware
app.use(helmet());
app.use(cors(corsOptions));

// Rate limiting
app.use(globalLimiter);

// Body parsing - exclude Stripe webhook route (needs raw body)
app.use((req, res, next) => {
  if (req.originalUrl === `/api/${env.apiVersion}/billing/webhook`) {
    next();
  } else {
    express.json({ limit: "10mb" })(req, res, next);
  }
});
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Cookie parsing
app.use(cookieParser());

// Request logging
if (env.isDevelopment) {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// API routes
app.use(`/api/${env.apiVersion}`, routes);

// Root route
app.get("/", (_req, res) => {
  res.json({
    success: true,
    message: "LumiTab API",
    version: env.apiVersion,
    docs: `/api/${env.apiVersion}/health`,
  });
});

// 404 handler
app.use(notFoundHandler);

// Error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Start listening
    app.listen(env.port, () => {
      logger.info(`🚀 Server is running on port ${env.port}`);
      logger.info(
        `📡 API available at http://localhost:${env.port}/api/${env.apiVersion}`,
      );
      logger.info(`🌍 Environment: ${env.nodeEnv}`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at:", promise, "reason:", reason);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  logger.info("SIGTERM received. Shutting down gracefully...");
  process.exit(0);
});

process.on("SIGINT", async () => {
  logger.info("SIGINT received. Shutting down gracefully...");
  process.exit(0);
});

startServer();

export default app;
