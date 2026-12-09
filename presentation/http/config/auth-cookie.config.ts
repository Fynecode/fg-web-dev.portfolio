import type { CookieOptions } from "express";

import { SESSION_POLICY } from
    "../../../domain/session/policies/session.policy.js";

const DAY = 24 * 60 * 60 * 1000;

export const AUTH_COOKIE_NAMES = Object.freeze({
    ACCESS_TOKEN: "access_token",
    REFRESH_TOKEN: "refresh_token",
    DEVICE_TOKEN: "device_token",
});

export const DEVICE_COOKIE_LIFETIME_MS = 90 * DAY;

export class AuthCookieConfig {

    constructor(
        private readonly isProduction: boolean
    ) {}

    private getBaseOptions(): CookieOptions {
        return {
            httpOnly: true,
            secure: this.isProduction,
            sameSite: this.isProduction ? "none" : "lax",
            path: "/",
        };
    }

    getRefreshTokenOptions(
        expiresAt: Date
    ): CookieOptions {

        return {
            ...this.getBaseOptions(),
            expires: expiresAt,
        };
    }

    getDeviceTokenOptions(): CookieOptions {

        return {
            ...this.getBaseOptions(),
            maxAge: DEVICE_COOKIE_LIFETIME_MS,
        };
    }

    getAccessTokenOptions(): CookieOptions {
        return {
            ...this.getBaseOptions(),
            maxAge: SESSION_POLICY.ACCESS_TOKEN_LIFETIME_MS,
        };
    }

    getClearCookieOptions(): CookieOptions {
        return this.getBaseOptions();
    }
}