"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tryCatch = exports.asyncHandler = void 0;
const asyncHandler = (fn) => {
    return (req, res, next) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
};
exports.asyncHandler = asyncHandler;
/**
 * Alternative: Wraps an async function that might throw
 */
const tryCatch = async (promise) => {
    try {
        const data = await promise;
        return [data, null];
    }
    catch (error) {
        return [null, error];
    }
};
exports.tryCatch = tryCatch;
//# sourceMappingURL=asyncHandler.js.map