import type { ZodIssue } from "zod";

export class RequestValidationError extends Error {
    constructor(
        public readonly issues: ZodIssue[]
    ) {
        super("Request validation failed.");

        this.name = "RequestValidationError";
    }
}