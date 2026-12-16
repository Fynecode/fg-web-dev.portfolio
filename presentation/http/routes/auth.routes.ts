import { Router } from "express";
import rateLimit from "express-rate-limit";

import { authComposition, trustedAdminOrigin } from
    "../../../composition/auth.instance.js";

import { validateRequest } from
    "../middleware/validate.middleware.js";

import { loginSchema } from
    "../validators/auth/login.validator.js";

const {
    loginController,
    sessionController
} = authComposition;

const authRouter = Router();

authRouter.use(trustedAdminOrigin);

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

authRouter.post(
    "/refresh",
    sessionController.refresh
);

authRouter.post(
    "/logout",
    sessionController.logout
);


export default authRouter;