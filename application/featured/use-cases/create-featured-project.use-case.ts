import { FeaturedProject } from
    "../../../domain/featured/entities/featured-project.entity.js";

import { ProjectMedia } from
    "../../../domain/featured/value-objects/project-media.value-object.js";

import type { FeaturedProjectRepository } from
    "../../../domain/featured/repositories/featured-project.repository.js";

import type { FeaturedProjectServiceType } from
    "../../../domain/featured/types/featured-project.types.js";

export interface CreateFeaturedProjectInput {
    title: string;
    description?: string | null;
    link?: string | null;
    serviceType: FeaturedProjectServiceType;
}

export class CreateFeaturedProjectUseCase {

    constructor(
        private readonly repository: FeaturedProjectRepository
    ) {}


    async execute(
        input: CreateFeaturedProjectInput
    ): Promise<FeaturedProject> {

        const title = FeaturedProject.validateTitle(input.title);

        const link = FeaturedProject.validateLink(
            input.link ?? null
        );

        return this.repository.create({
            title,
            description: input.description ?? null,
            link,
            serviceType: input.serviceType,
            status: "draft",
            media: new ProjectMedia({
                image: null,
                video: null
            })
        });

    }

}