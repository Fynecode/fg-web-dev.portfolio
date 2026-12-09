import { FeaturedProjectNotFoundError } from "../../../application/featured/errors/featured-project-not-found.error.js";

import { MediaUpdateRollbackError } from "../../../application/featured/errors/media-update-rollback.error.js";

import { MediaCleanupFailedError } from "../../../application/featured/errors/media-cleanup-failed.error.js";

import { InvalidFeaturedProjectError } from "../../../domain/featured/errors/invalid-featured-project.error.js";

import { InvalidProjectMediaError } from "../../../domain/featured/value-objects/project-media.value-object.js";

import { RequestValidationError } from "./request-validation.error.js";

import { InvalidCredentialsError } from "../../../application/auth/errors/invalid-credentials.error.js";

import { InvalidEmailError } from "../../../domain/admin/errors/invalid-email.error.js";

export interface HttpError {
    statusCode: number;
    code: string;
    message: string;
}

export function mapHttpError(error: unknown): HttpError {
    if (error instanceof FeaturedProjectNotFoundError) {
        return {
            statusCode: 404,
            code: "FEATURED_PROJECT_NOT_FOUND",
            message: (error as Error).message
        };
    }

    if (error instanceof InvalidCredentialsError) {
        return {
            statusCode: 401,
            code: "INVALID_CREDENTIALS",
            message: "Invalid email or password."
        };
    }

    if (error instanceof InvalidEmailError) {
        return {
            statusCode: 400,
            code: "INVALID_EMAIL",
            message: "Invalid email address."
        };
    }

    if (error instanceof InvalidFeaturedProjectError) {
        return {
            statusCode: 400,
            code: "INVALID_FEATURED_PROJECT",
            message: (error as Error).message
        };
    }

    if (error instanceof RequestValidationError) {
        return {
            statusCode: 400,
            code: "VALIDATION_ERROR",
            message: "One or more request fields are invalid."
        };
    }

    if (error instanceof InvalidProjectMediaError) {
        return {
            statusCode: 400,
            code: "INVALID_PROJECT_MEDIA",
            message: (error as Error).message
        };
    }

    if (error instanceof MediaUpdateRollbackError) {
        return {
            statusCode: 500,
            code: "MEDIA_UPDATE_FAILED",
            message: "The media update failed. Some temporary uploaded assets may require cleanup."
        };
    }

    if (error instanceof MediaCleanupFailedError) {
        return {
            statusCode: 500,
            code: "MEDIA_CLEANUP_FAILED",
            message: "The project was updated, but some previous media assets could not be deleted."
        };
    }

    return {
        statusCode: 500,
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred."
    };
}