import { Router } from "express";

import rateLimit from "express-rate-limit";


import { featuredProjectComposition } from
    "../../../composition/featured-project.instance.js";

import { enquiryComposition } from
    "../../../composition/enquiry.instance.js";


import { validateRequest } from
    "../middleware/validate.middleware.js";

import { getPublishedFeaturedProjectsSchema } from
    "../validators/featured/featured-project.validators.js";

import { sendEnquirySchema } from
    "../validators/enquiry/enquiry.validator.js";


const { featuredProjectController } =
    featuredProjectComposition;

const { enquiryController } =
    enquiryComposition;


const publicRouter = Router();


// Email rate limiter

const emailLimiter = rateLimit({

    windowMs: 2 * 60 * 1000,

    limit: 3,

    standardHeaders: true,

    legacyHeaders: false,

    message: {

        success: false,

        error: {

            code: "RATE_LIMIT_EXCEEDED",

            message: "Too many email requests. Please try again later."

        }

    }

});


// Contact enquiry

publicRouter.post(

    "/email",

    emailLimiter,

    validateRequest(sendEnquirySchema),

    enquiryController.send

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