"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const winston_1 = __importDefault(require("winston"));
const path_1 = __importDefault(require("path"));
const env_1 = require("../config/env");
const logFormat = winston_1.default.format.combine(winston_1.default.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), winston_1.default.format.errors({ stack: true }), winston_1.default.format.printf(({ level, message, timestamp, stack }) => {
    return `${timestamp} [${level.toUpperCase()}]: ${stack || message}`;
}));
const transports = [
    new winston_1.default.transports.Console({
        format: winston_1.default.format.combine(winston_1.default.format.colorize(), logFormat),
    }),
];
// Add file transport in production
if (env_1.env.isProduction) {
    transports.push(new winston_1.default.transports.File({
        filename: path_1.default.join(__dirname, '../../logs/error.log'),
        level: 'error',
        format: logFormat,
    }), new winston_1.default.transports.File({
        filename: path_1.default.join(__dirname, '../../logs/combined.log'),
        format: logFormat,
    }));
}
exports.logger = winston_1.default.createLogger({
    level: env_1.env.isDevelopment ? 'debug' : 'info',
    format: logFormat,
    transports,
    exceptionHandlers: [
        new winston_1.default.transports.Console(),
    ],
    rejectionHandlers: [
        new winston_1.default.transports.Console(),
    ],
});
//# sourceMappingURL=logger.js.map