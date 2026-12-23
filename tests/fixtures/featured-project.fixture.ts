import { FeaturedProject } from
    "../../domain/featured/entities/featured-project.entity.js";

import { ProjectMedia } from
    "../../domain/featured/value-objects/project-media.value-object.js";

import type { FeaturedProjectProps } from
    "../../domain/featured/types/featured-project.types.js";


export function createFeaturedProjectProps(
    overrides: Partial<FeaturedProjectProps> = {}
): FeaturedProjectProps {

    return {

        id: "project-001",

        title: "Business Registration System",

        description: "A business registration platform.",

        link: "https://example.com",

        serviceType: "internal_tool",

        status: "draft",

        media: new ProjectMedia({
            image: null,
            video: null
        }),

        createdAt: new Date("2026-01-01T10:00:00Z"),

        updatedAt: new Date("2026-01-01T10:00:00Z"),

        ...overrides

    };

}


export function createFeaturedProject(
    overrides: Partial<FeaturedProjectProps> = {}
): FeaturedProject {

    return FeaturedProject.create(
        createFeaturedProjectProps(overrides)
    );

}