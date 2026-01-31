"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateMultiple = exports.validate = void 0;
const zod_1 = require("zod");
const utils_1 = require("../utils");
/**
 * Middleware to validate request data using Zod schemas
 */
const validate = (schema, target = 'body') => {
    return (req, res, next) => {
        try {
            const data = req[target];
            const result = schema.safeParse(data);
            if (!result.success) {
                const errors = result.error.issues.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                }));
                utils_1.ApiResponse.validationError(res, 'Validation failed', errors);
                return;
            }
            // Replace the request data with the validated data
            req[target] = result.data;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const errors = error.issues.map((issue) => ({
                    field: issue.path.join('.'),
                    message: issue.message,
                }));
                utils_1.ApiResponse.validationError(res, 'Validation failed', errors);
                return;
            }
            next(error);
        }
    };
};
exports.validate = validate;
/**
 * Validate multiple targets at once
 */
const validateMultiple = (schemas) => {
    return (req, res, next) => {
        const allErrors = [];
        for (const [target, schema] of Object.entries(schemas)) {
            if (schema) {
                const data = req[target];
                const result = schema.safeParse(data);
                if (!result.success) {
                    const errors = result.error.issues.map((issue) => ({
                        field: `${target}.${issue.path.join('.')}`,
                        message: issue.message,
                    }));
                    allErrors.push(...errors);
                }
                else {
                    req[target] = result.data;
                }
            }
        }
        if (allErrors.length > 0) {
            utils_1.ApiResponse.validationError(res, 'Validation failed', allErrors);
            return;
        }
        next();
    };
};
exports.validateMultiple = validateMultiple;
//# sourceMappingURL=validator.js.map