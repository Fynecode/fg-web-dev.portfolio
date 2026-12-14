import { Router } from "express";
import rateLimit from "express-rate-limit";

import { featuredProjectComposition } from
    "../../../composition/featured-project.instance.js";

import { validateRequest } from
    "../middleware/validate.middleware.js";

import { getPublishedFeaturedProjectsSchema } from
    "../validators/featured/featured-project.validators.js";


// Legacy email functionality
import { sendEmailCtr } from
    "../../../controllers/public.controller.js";

import { validatePublicEmail } from
    "../../../validations/public.validation.js";


const { featuredProjectController } =
    featuredProjectComposition;


const publicRouter = Router();


const emailLimiter = rateLimit({
    windowMs: 2 * 60 * 1000,
    limit: 3,
    standardHeaders: true,
    legacyHeaders: false,

    message: {
        message: "Too many email requests, please try again later."
    }
});


// Contact email
publicRouter.post(
    "/email",
    emailLimiter,
    validatePublicEmail,
    sendEmailCtr
);


// All published projects
publicRouter.get(
    "/",
    validateRequest(getPublishedFeaturedProjectsSchema),
    featuredProjectController.getPublished
);


// Published projects by service type
publicRouter.get(
    "/:serviceType",
    validateRequest(getPublishedFeaturedProjectsSchema),
    featuredProjectController.getPublished
);


export default publicRouter;