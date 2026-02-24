"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudinary = exports.corsOptions = exports.disconnectDatabase = exports.connectDatabase = exports.prisma = exports.validateEnv = exports.env = void 0;
var env_1 = require("./env");
Object.defineProperty(exports, "env", { enumerable: true, get: function () { return env_1.env; } });
Object.defineProperty(exports, "validateEnv", { enumerable: true, get: function () { return env_1.validateEnv; } });
var database_1 = require("./database");
Object.defineProperty(exports, "prisma", { enumerable: true, get: function () { return database_1.prisma; } });
Object.defineProperty(exports, "connectDatabase", { enumerable: true, get: function () { return database_1.connectDatabase; } });
Object.defineProperty(exports, "disconnectDatabase", { enumerable: true, get: function () { return database_1.disconnectDatabase; } });
var cors_1 = require("./cors");
Object.defineProperty(exports, "corsOptions", { enumerable: true, get: function () { return cors_1.corsOptions; } });
var cloudinary_1 = require("./cloudinary");
Object.defineProperty(exports, "cloudinary", { enumerable: true, get: function () { return cloudinary_1.cloudinary; } });
//# sourceMappingURL=index.js.map