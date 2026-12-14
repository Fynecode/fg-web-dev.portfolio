import type { RequestHandler } from "express";

import type { AuthenticateUseCase } from
    "../../../application/auth/use-cases/authenticate.use-case.js";

import { UnauthenticatedError } from
    "../../../application/auth/errors/unauthenticated.error.js";

import { AUTH_COOKIE_NAMES } from
    "../config/auth-cookie.config.js";

export function createAuthenticateMiddleware(
    authenticateUseCase: AuthenticateUseCase
): RequestHandler {

    return async (req, res, next) => {

        const accessToken: unknown =
            req.cookies?.[AUTH_COOKIE_NAMES.ACCESS_TOKEN];


        if (
            typeof accessToken !== "string" ||
            !accessToken.trim()
        ) {
            throw new UnauthenticatedError();
        }


        res.locals.auth =
            await authenticateUseCase.execute(accessToken);


        next();

    };

}