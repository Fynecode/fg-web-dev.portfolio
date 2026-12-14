import { Router } from "express";
import rateLimit from "express-rate-limit";


// Composition instances
import { adminComposition } from
    "../../../composition/admin.instance.js";

import {
    authComposition,
    trustedAdminOrigin
} from "../../../composition/auth.instance.js";


// Middleware
import { validateRequest } from
    "../middleware/validate.middleware.js";


// Validators
import {
    updateAdminSchema,
    changeEmailSchema,
    changePasswordSchema
} from "../validators/admin/admin.validators.js";


const { adminController } = adminComposition;

const { authenticate } = authComposition;


const adminRouter = Router();


// Protect all administrator routes
adminRouter.use(
    trustedAdminOrigin,
    authenticate
);


// Limit credential change attempts
const credentialChangeLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: true,
    legacyHeaders: false,

    skipSuccessfulRequests: true,

    handler: (_req, res) => {

        res.status(429).json({
            success: false,
            error: {
                code: "TOO_MANY_CREDENTIAL_CHANGE_ATTEMPTS",
                message:
                    "Too many attempts. Please try again later."
            }
        });

    }

});


// Get authenticated administrator
adminRouter.get(
    "/me",
    adminController.getMe
);


// Update administrator details
adminRouter.patch(
    "/me",
    validateRequest(updateAdminSchema),
    adminController.updateMe
);


// Change email
adminRouter.patch(
    "/me/email",
    credentialChangeLimiter,
    validateRequest(changeEmailSchema),
    adminController.changeEmail
);


// Change password
adminRouter.patch(
    "/me/password",
    credentialChangeLimiter,
    validateRequest(changePasswordSchema),
    adminController.changePassword
);


export default adminRouter;