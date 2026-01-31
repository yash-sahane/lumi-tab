"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corsOptions = exports.disconnectDatabase = exports.connectDatabase = exports.prisma = exports.validateEnv = exports.env = void 0;
var env_1 = require("./env");
Object.defineProperty(exports, "env", { enumerable: true, get: function () { return env_1.env; } });
Object.defineProperty(exports, "validateEnv", { enumerable: true, get: function () { return env_1.validateEnv; } });
var database_1 = require("./database");
Object.defineProperty(exports, "prisma", { enumerable: true, get: function () { return database_1.prisma; } });
Object.defineProperty(exports, "connectDatabase", { enumerable: true, get: function () { return database_1.connectDatabase; } });
Object.defineProperty(exports, "disconnectDatabase", { enumerable: true, get: function () { return database_1.disconnectDatabase; } });
var cors_1 = require("./cors");
Object.defineProperty(exports, "corsOptions", { enumerable: true, get: function () { return cors_1.corsOptions; } });
//# sourceMappingURL=index.js.map