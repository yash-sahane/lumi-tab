"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const config_1 = require("./config");
const middleware_1 = require("./middleware");
const utils_1 = require("./utils");
const routes_1 = __importDefault(require("./routes"));
// Validate environment variables
(0, config_1.validateEnv)();
// Create Express app
const app = (0, express_1.default)();
// Trust proxy (for rate limiting behind reverse proxy)
app.set("trust proxy", 1);
// Security middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)(config_1.corsOptions));
// Rate limiting
app.use(middleware_1.globalLimiter);
// Body parsing - exclude Stripe webhook route (needs raw body)
app.use((req, res, next) => {
    if (req.originalUrl === `/api/${config_1.env.apiVersion}/billing/webhook`) {
        next();
    }
    else {
        express_1.default.json({ limit: "10mb" })(req, res, next);
    }
});
app.use(express_1.default.urlencoded({ extended: true, limit: "10mb" }));
// Cookie parsing
app.use((0, cookie_parser_1.default)());
// Request logging
if (config_1.env.isDevelopment) {
    app.use((0, morgan_1.default)("dev"));
}
else {
    app.use((0, morgan_1.default)("combined"));
}
// API routes
app.use(`/api/${config_1.env.apiVersion}`, routes_1.default);
// Root route
app.get("/", (_req, res) => {
    res.json({
        success: true,
        message: "LumiTab API",
        version: config_1.env.apiVersion,
        docs: `/api/${config_1.env.apiVersion}/health`,
    });
});
// 404 handler
app.use(middleware_1.notFoundHandler);
// Error handler
app.use(middleware_1.errorHandler);
// Start server
const startServer = async () => {
    try {
        // Connect to database
        await (0, config_1.connectDatabase)();
        // Start listening
        app.listen(config_1.env.port, () => {
            utils_1.logger.info(`🚀 Server is running on port ${config_1.env.port}`);
            utils_1.logger.info(`📡 API available at http://localhost:${config_1.env.port}/api/${config_1.env.apiVersion}`);
            utils_1.logger.info(`🌍 Environment: ${config_1.env.nodeEnv}`);
        });
    }
    catch (error) {
        utils_1.logger.error("Failed to start server:", error);
        process.exit(1);
    }
};
// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
    utils_1.logger.error("Unhandled Rejection at:", promise, "reason:", reason);
});
// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
    utils_1.logger.error("Uncaught Exception:", error);
    process.exit(1);
});
// Graceful shutdown
process.on("SIGTERM", async () => {
    utils_1.logger.info("SIGTERM received. Shutting down gracefully...");
    process.exit(0);
});
process.on("SIGINT", async () => {
    utils_1.logger.info("SIGINT received. Shutting down gracefully...");
    process.exit(0);
});
startServer();
exports.default = app;
//# sourceMappingURL=app.js.map