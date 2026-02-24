"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("./auth.routes"));
const users_routes_1 = __importDefault(require("./users.routes"));
const templates_routes_1 = __importDefault(require("./templates.routes"));
const admin_routes_1 = __importDefault(require("./admin.routes"));
const cards_routes_1 = __importDefault(require("./cards.routes"));
const portfolio_routes_1 = __importDefault(require("./portfolio.routes"));
const billing_routes_1 = __importDefault(require("./billing.routes"));
const upload_routes_1 = __importDefault(require("./upload.routes"));
const analytics_routes_1 = __importDefault(require("./analytics.routes"));
const requests_routes_1 = __importDefault(require("./requests.routes"));
const notifications_routes_1 = __importDefault(require("./notifications.routes"));
const middleware_1 = require("../middleware");
const router = (0, express_1.Router)();
// Apply API rate limiter to all routes
router.use(middleware_1.apiLimiter);
// Health check
router.get("/health", (_req, res) => {
    res.json({
        success: true,
        message: "API is running",
        timestamp: new Date().toISOString(),
        version: process.env.API_VERSION || "v1",
    });
});
// Mount route modules
router.use("/auth", auth_routes_1.default);
router.use("/users", users_routes_1.default);
router.use("/templates", templates_routes_1.default);
router.use("/cards", cards_routes_1.default);
router.use("/portfolio", portfolio_routes_1.default);
router.use("/admin", middleware_1.authenticate, middleware_1.requireAdmin, admin_routes_1.default);
router.use("/billing", billing_routes_1.default);
router.use("/analytics", analytics_routes_1.default);
router.use("/requests", requests_routes_1.default);
router.use("/notifications", notifications_routes_1.default);
router.use("/uploads", upload_routes_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map