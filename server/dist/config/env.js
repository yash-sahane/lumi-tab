"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
exports.validateEnv = validateEnv;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
// Load environment variables
dotenv_1.default.config({ path: path_1.default.resolve(__dirname, "../../.env.local") });
exports.env = {
    // Server
    nodeEnv: process.env.NODE_ENV || "development",
    port: parseInt(process.env.PORT || "5000", 10),
    apiVersion: process.env.API_VERSION || "v1",
    isProduction: process.env.NODE_ENV === "production",
    isDevelopment: process.env.NODE_ENV === "development",
    // Database
    databaseUrl: process.env.DATABASE_URL || "",
    // Redis
    redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
    // JWT
    jwt: {
        accessSecret: process.env.JWT_ACCESS_SECRET || "access-secret",
        refreshSecret: process.env.JWT_REFRESH_SECRET || "refresh-secret",
        accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
        refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    },
    // Client
    clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
    // Stripe
    stripe: {
        secretKey: process.env.STRIPE_SECRET_KEY || "",
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
        basicPriceId: process.env.STRIPE_BASIC_PRICE_ID || "",
        proPriceId: process.env.STRIPE_PRO_PRICE_ID || "",
    },
    // Cloudinary — supports CLOUDINARY_URL (cloudinary://key:secret@cloud) or individual vars
    cloudinary: (() => {
        const url = process.env.CLOUDINARY_URL || "";
        if (url) {
            const match = url.match(/^cloudinary:\/\/(\d+):([^@]+)@(.+)$/);
            if (match) {
                return { apiKey: match[1], apiSecret: match[2], cloudName: match[3] };
            }
        }
        return {
            cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
            apiKey: process.env.CLOUDINARY_API_KEY || "",
            apiSecret: process.env.CLOUDINARY_API_SECRET || "",
        };
    })(),
    // Email
    email: {
        host: process.env.SMTP_HOST || "",
        port: parseInt(process.env.SMTP_PORT || "587", 10),
        user: process.env.SMTP_USER || "",
        pass: process.env.SMTP_PASS || "",
        from: process.env.EMAIL_FROM || "noreply@lumitab.in",
    },
    // Google OAuth
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID || "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        callbackUrl: process.env.GOOGLE_CALLBACK_URL || "",
    },
};
// Validate required environment variables
function validateEnv() {
    const required = ["DATABASE_URL", "JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"];
    const missing = required.filter((key) => !process.env[key]);
    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
}
//# sourceMappingURL=env.js.map