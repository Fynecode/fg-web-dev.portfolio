import type { FeaturedProjectRepository } from
    "../../../domain/featured/repositories/featured-project.repository.js";

import type { FeaturedProject } from
    "../../../domain/featured/entities/featured-project.entity.js";

import type {
    FeaturedProjectFilters,
    FeaturedProjectServiceType
} from "../../../domain/featured/types/featured-project.types.js";


export class GetPublishedFeaturedProjectsUseCase {

    constructor(
        private readonly repository: FeaturedProjectRepository
    ) {}


    async execute(
        serviceType?: FeaturedProjectServiceType
    ): Promise<FeaturedProject[]> {

        const filters: FeaturedProjectFilters = {
            status: "published"
        };

        if (serviceType !== undefined) {
            filters.serviceType = serviceType;
        }

        return this.repository.findAll(filters);

    }

}