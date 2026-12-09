import type { Request, Response } from "express";

import type { LoginRequest } from
    "../../validators/auth/login.validator.js";

import type { LoginWorkflow } from
    "../../../../application/auth/workflows/login.workflow.js";

import { parseDeviceInfo } from
    "../../utils/parse-device-info.js";

import {
    AuthCookieConfig,
    AUTH_COOKIE_NAMES,
} from "../../config/auth-cookie.config.js";

export class LoginController {

    constructor(
        private readonly loginWorkflow: LoginWorkflow,
        private readonly cookieConfig: AuthCookieConfig
    ) {}


    handle = async (
        req: Request,
        res: Response
    ): Promise<void> => {

        const { email, password } =
            (res.locals.validated as LoginRequest).body;

        const device = parseDeviceInfo(
            req.get("User-Agent")
        );

        const deviceCookie: unknown =
            req.cookies?.[AUTH_COOKIE_NAMES.DEVICE_TOKEN];

        const recognitionToken =
            typeof deviceCookie === "string" &&
            /^[A-Za-z0-9_-]{43}$/.test(deviceCookie)
                ? deviceCookie
                : null;


        const result = await this.loginWorkflow.execute({
            email,
            password,
            device,
            recognitionToken,
        });

        res.cookie(
            AUTH_COOKIE_NAMES.ACCESS_TOKEN,
            result.accessToken,
            this.cookieConfig.getAccessTokenOptions()
        );

        res.cookie(
            AUTH_COOKIE_NAMES.REFRESH_TOKEN,
            result.refreshToken,
            this.cookieConfig.getRefreshTokenOptions(
                result.refreshTokenExpiresAt
            )
        );

        if (result.recognitionToken) {
            res.cookie(
                AUTH_COOKIE_NAMES.DEVICE_TOKEN,
                result.recognitionToken,
                this.cookieConfig.getDeviceTokenOptions()
            );
        }

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            admin: result.admin,
        });
    };
}