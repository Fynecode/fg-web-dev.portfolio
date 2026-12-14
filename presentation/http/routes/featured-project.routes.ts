import { Router } from "express";

import { featuredProjectComposition } from
    "../../../composition/featured-project.instance.js";

import { validateRequest } from
    "../middleware/validate.middleware.js";

import { projectMediaUpload } from
    "../middleware/project-media-upload.middleware.js";

import {
    createFeaturedProjectSchema,
    updateFeaturedProjectSchema,
    updateFeaturedProjectMediaSchema,
    featuredProjectParamsSchema,
    getFeaturedProjectsSchema
} from "../validators/featured/featured-project.validators.js";

import {
    authComposition,
    trustedAdminOrigin
} from "../../../composition/auth.instance.js";


const { authenticate } = authComposition;

const { featuredProjectController } =
    featuredProjectComposition;


const featuredRouter = Router();


// Protect all featured project routes
featuredRouter.use( trustedAdminOrigin, authenticate);


// Create
featuredRouter.post(
    "/",
    validateRequest(createFeaturedProjectSchema),
    featuredProjectController.create
);


// Get all
featuredRouter.get(
    "/",
    validateRequest(getFeaturedProjectsSchema),
    featuredProjectController.getAll
);


// Get by ID
featuredRouter.get(
    "/:id",
    validateRequest(featuredProjectParamsSchema),
    featuredProjectController.getById
);


// Update details
featuredRouter.patch(
    "/:id",
    validateRequest(updateFeaturedProjectSchema),
    featuredProjectController.update
);


// Update media
featuredRouter.patch(
    "/:id/media",
    validateRequest(featuredProjectParamsSchema),
    projectMediaUpload,
    validateRequest(updateFeaturedProjectMediaSchema),
    featuredProjectController.updateMedia
);


// Publish
featuredRouter.patch(
    "/:id/publish",
    validateRequest(featuredProjectParamsSchema),
    featuredProjectController.publish
);


// Unpublish
featuredRouter.patch(
    "/:id/unpublish",
    validateRequest(featuredProjectParamsSchema),
    featuredProjectController.unpublish
);


// Delete
featuredRouter.delete(
    "/:id",
    validateRequest(featuredProjectParamsSchema),
    featuredProjectController.delete
);


export default featuredRouter;