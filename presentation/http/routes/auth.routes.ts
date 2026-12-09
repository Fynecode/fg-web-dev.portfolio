import { Router } from "express";
import rateLimit from "express-rate-limit";

import { createAuthComposition } from
    "../../../composition/auth.composition.js";

import {
    JWT_ACCESS_TOKEN_SECRET,
    NODE_ENV,
} from "../../../config/config.js";

import { validateRequest } from
    "../middleware/validate.middleware.js";

import { loginSchema } from
    "../validators/auth/login.validator.js";


if (!JWT_ACCESS_TOKEN_SECRET?.trim()) {
    throw new Error(
        "JWT_ACCESS_TOKEN_SECRET is required."
    );
}


const { loginController } = createAuthComposition({
    accessTokenSecret: JWT_ACCESS_TOKEN_SECRET,
    isProduction: NODE_ENV === "production",
});


const authRouter = Router();


const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,

    handler: (_req, res) => {
        res.status(429).json({
            success: false,
            error: {
                code: "TOO_MANY_LOGIN_ATTEMPTS",
                message:
                    "Too many login attempts. Please try again later."
            }
        });
    }
});


authRouter.post(
    "/login",
    loginLimiter,
    validateRequest(loginSchema),
    loginController.handle
);


export default authRouter;