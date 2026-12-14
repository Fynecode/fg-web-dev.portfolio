import { createAuthComposition } from
    "./auth.composition.js";

import { createTrustedOriginMiddleware } from
    "../presentation/http/middleware/trusted-origin.middleware.js";

import {
    JWT_ACCESS_TOKEN_SECRET,
    NODE_ENV,
    ADMIN_URL
} from "../config/config.js";


if (!JWT_ACCESS_TOKEN_SECRET?.trim()) {
    throw new Error(
        "JWT_ACCESS_TOKEN_SECRET is required."
    );
}

export const authComposition = createAuthComposition({
    accessTokenSecret: JWT_ACCESS_TOKEN_SECRET,
    isProduction: NODE_ENV === "production"
});


if (!ADMIN_URL?.trim()) {
    throw new Error("ADMIN_URL is required.");
}

export const trustedAdminOrigin =
    createTrustedOriginMiddleware(ADMIN_URL);