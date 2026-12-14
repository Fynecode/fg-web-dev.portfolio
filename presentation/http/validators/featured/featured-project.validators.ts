import { z } from "zod";

const serviceTypeSchema = z.enum([
    "business_website",
    "internal_tool",
    "automated_workflow"
]);

const statusSchema = z.enum([
    "draft",
    "published"
]);

const projectParamsSchema = z.strictObject({
    id: z.string()
        .trim()
        .min(1, "Project ID is required.")
});

const projectLinkSchema = z.string()
    .trim()
    .url("A valid URL is required.")
    .refine(
        link => /^https?:\/\//i.test(link),
        "Only HTTP and HTTPS URLs are allowed."
    )
    .nullable();

// Create
export const createFeaturedProjectSchema = z.object({

    body: z.strictObject({
        title: z.string()
            .trim()
            .min(1, "Title is required."),

        description: z.string()
            .trim()
            .nullable()
            .optional(),

        link: projectLinkSchema.optional(),

        serviceType: serviceTypeSchema
    })

});

// Update details
export const updateFeaturedProjectSchema = z.object({

    params: projectParamsSchema,

    body: z.strictObject({
        title: z.string().trim().min(1).optional(),
        description: z.string().trim().nullable().optional(),
        link: projectLinkSchema.optional(),
        serviceType: serviceTypeSchema.optional()
    }).refine(
        data => Object.values(data).some(
            value => value !== undefined
        ),
        "At least one field must be provided."
    )

});

// Update media
export const updateFeaturedProjectMediaSchema = z.object({

    params: projectParamsSchema,

    body: z.strictObject({
        removeImage: z.enum(["true", "false"])
            .optional()
            .transform(value => value === "true"),

        removeVideo: z.enum(["true", "false"])
            .optional()
            .transform(value => value === "true")
    })

});

// Operations requiring a project ID
export const featuredProjectParamsSchema = z.object({
    params: projectParamsSchema
});


// Get all projects
export const getFeaturedProjectsSchema = z.object({

    query: z.strictObject({
        status: statusSchema.optional(),
        serviceType: serviceTypeSchema.optional()
    })

});


export const getPublishedFeaturedProjectsSchema = z.object({

    params: z.strictObject({
        serviceType: serviceTypeSchema.optional()
    })

});

// Request types
export type CreateFeaturedProjectRequest =
    z.infer<typeof createFeaturedProjectSchema>;

export type UpdateFeaturedProjectRequest =
    z.infer<typeof updateFeaturedProjectSchema>;

export type UpdateFeaturedProjectMediaRequest =
    z.infer<typeof updateFeaturedProjectMediaSchema>;

export type FeaturedProjectParamsRequest =
    z.infer<typeof featuredProjectParamsSchema>;

export type GetFeaturedProjectsRequest =
    z.infer<typeof getFeaturedProjectsSchema>;

export type GetPublishedFeaturedProjectsRequest =
    z.infer<typeof getPublishedFeaturedProjectsSchema>;