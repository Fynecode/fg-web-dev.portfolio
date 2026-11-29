import { FeaturedProject } from "../../../domain/featured/entities/featured-project.entity.js";

import { ProjectMedia } from "../../../domain/featured/value-objects/project-media.value-object.js";

import type { FeaturedProjectRepository } from "../../../domain/featured/repositories/featured-project.repository.js";

import type {
    FeaturedProjectServiceType
} from "../../../domain/featured/types/featured-project.types.js";

import type {
    FeaturedProjectIdGenerator
} from "../ports/featured-project-id-generator.js";

export interface CreateFeaturedProjectInput {
    title: string;
    description?: string | null;
    link?: string | null;
    serviceType: FeaturedProjectServiceType;
}

export class CreateFeaturedProjectUseCase {
    constructor(
        private readonly repository: FeaturedProjectRepository,
        private readonly idGenerator: FeaturedProjectIdGenerator
    ) {}

    async execute(
        input: CreateFeaturedProjectInput
    ): Promise<FeaturedProject> {
        const now = new Date();

        const project = new FeaturedProject({
            id: this.idGenerator.generate(),
            title: input.title,
            description: input.description ?? null,
            link: input.link ?? null,
            serviceType: input.serviceType,
            status: "draft",
            media: new ProjectMedia({
                image: null,
                video: null
            }),
            createdAt: now,
            updatedAt: now
        });

        await this.repository.create(project);

        return project;
    }
}
