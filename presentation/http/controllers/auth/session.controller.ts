import type {
    Request,
    Response,
    RequestHandler
} from "express";


import type { RefreshSessionUseCase } from
    "../../../../application/auth/use-cases/refresh-session.use-case.js";

import type { LogoutUseCase } from
    "../../../../application/auth/use-cases/logout.use-case.js";

import { UnauthenticatedError } from
    "../../../../application/auth/errors/unauthenticated.error.js";


import {
    AuthCookieConfig,
    AUTH_COOKIE_NAMES
} from "../../config/auth-cookie.config.js";


export class SessionController {

    constructor(
        private readonly refreshSessionUseCase: RefreshSessionUseCase,
        private readonly logoutUseCase: LogoutUseCase,
        private readonly cookieConfig: AuthCookieConfig
    ) {}


    private getRefreshToken(
        req: Request
    ): string | null {

        const token: unknown =
            req.cookies?.[AUTH_COOKIE_NAMES.REFRESH_TOKEN];


        if (
            typeof token !== "string" ||
            !/^[A-Za-z0-9_-]{43}$/.test(token)
        ) {
            return null;
        }


        return token;

    }


    private clearAuthCookies(res: Response): void {

        const options =
            this.cookieConfig.getClearCookieOptions();


        res.clearCookie(
            AUTH_COOKIE_NAMES.ACCESS_TOKEN,
            options
        );

        res.clearCookie(
            AUTH_COOKIE_NAMES.REFRESH_TOKEN,
            options
        );

    }


    // Refresh session

    refresh: RequestHandler = async (req, res) => {

        res.setHeader("Cache-Control", "no-store");

        const refreshToken =
            this.getRefreshToken(req);


        if (!refreshToken) {

            this.clearAuthCookies(res);

            throw new UnauthenticatedError();

        }


        try {

            const result =
                await this.refreshSessionUseCase.execute(
                    refreshToken
                );


            res.cookie(
                AUTH_COOKIE_NAMES.ACCESS_TOKEN,
                result.accessToken,
                this.cookieConfig.getAccessTokenOptions()
            );


            if (result.rotatedRefreshToken) {

                res.cookie(
                    AUTH_COOKIE_NAMES.REFRESH_TOKEN,
                    result.rotatedRefreshToken.token,
                    this.cookieConfig.getRefreshTokenOptions(
                        result.rotatedRefreshToken.expiresAt
                    )
                );

            }


            res.status(204).send();

        } catch (error: unknown) {

            if (error instanceof UnauthenticatedError) {
                this.clearAuthCookies(res);
            }

            throw error;

        }

    };


    // Logout

    logout: RequestHandler = async (req, res) => {

        res.setHeader("Cache-Control", "no-store");

        const refreshToken =
            this.getRefreshToken(req);


        if (refreshToken) {

            await this.logoutUseCase.execute(
                refreshToken
            );

        }


        this.clearAuthCookies(res);

        res.status(204).send();

    };

}