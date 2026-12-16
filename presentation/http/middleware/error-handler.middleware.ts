import type { ErrorRequestHandler } from "express";

import { mapHttpError } from "../errors/http-error.mapper.js";

export const errorHandler: ErrorRequestHandler = (
    error,
    req,
    res,
    next
) => {
    if (res.headersSent) {
        next(error);
        return;
    }

    const httpError = mapHttpError(error);

    // Log the original error internally.
    if (httpError.statusCode >= 500) {
        console.error({
            method: req.method,
            path: req.path,
            code: httpError.code,
            errorName:
                error instanceof Error
                    ? error.name
                    : "UnknownError"
        });

        if (process.env.NODE_ENV !== "production") {

            console.error(error);

        }
    }

    res.status(httpError.statusCode).json({
        success: false,
        error: {
            code: httpError.code,
            message: httpError.message
        }
    });
};