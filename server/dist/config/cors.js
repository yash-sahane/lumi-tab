"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOptions = void 0;
const env_1 = require("./env");
exports.corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) {
            return callback(null, true);
        }
        const allowedOrigins = [
            env_1.env.clientUrl,
            'http://localhost:3000',
            'http://localhost:3001',
        ];
        if (env_1.env.isProduction) {
            // Add production domains
            allowedOrigins.push('https://lumitab.in', 'https://www.lumitab.in');
        }
        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Refresh-Token'],
    exposedHeaders: ['X-Total-Count'],
    maxAge: 86400, // 24 hours
};
//# sourceMappingURL=cors.js.map