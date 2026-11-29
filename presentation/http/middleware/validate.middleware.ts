import type { RequestHandler } from "express";
import type { ZodType } from "zod";

import { RequestValidationError } from "../errors/request-validation.error.js";

export function validateRequest<T>(
    schema: ZodType<T>
): RequestHandler {
    return (req, res, next) => {
        const result = schema.safeParse({
            body: req.body,
            params: req.params,
            query: req.query
        });

        if (!result.success) {
            next(new RequestValidationError(result.error.issues));
            return;
        }

        res.locals.validated = result.data;

        next();
    };
}