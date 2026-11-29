import { z } from "zod";

const serviceTypeSchema = z.enum([
    "business_website",
    "internal_tool",
    "automated_workflow"
]);

const projectIdSchema = z.string().trim().min(1, "Project ID is required.");

const projectParamsSchema = z.object({
    id: projectIdSchema
});

const createFeaturedProjectSchema = z.object({
    title: z.string().trim().min(1, "Title is required."),
    description: z.string().trim().nullable().optional(),
    link: z.string().url("A valid URL is required.").nullable().optional(),
    serviceType: serviceTypeSchema.optional()
});

const updateFeaturedProjectSchema = z.object({
    title: z.string().trim().min(1).optional(),
    description: z.string().trim().nullable().optional(),
    link: z.string().url().nullable().optional(),
    serviceType: serviceTypeSchema.optional()
}).refine(
    data => Object.keys(data).length > 0,
    "At least one field must be provided."
);

const featuredProjectFiltersSchema = z.object({
    status: z.enum(["draft", "published"]).optional(),
    serviceType: serviceTypeSchema.optional()
});

export const createFeaturedProjectValidator = z.object({
    body: createFeaturedProjectSchema
});

export const updateFeaturedProjectValidator = z.object({
    params: projectParamsSchema,
    body: updateFeaturedProjectSchema
});

export const getFeaturedProjectValidator = z.object({
    params: projectParamsSchema
});

export const getFeaturedProjectsValidator = z.object({
    query: featuredProjectFiltersSchema
});

export const deleteFeaturedProjectValidator = z.object({
    params: projectParamsSchema
});