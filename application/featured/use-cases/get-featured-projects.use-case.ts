import type { FeaturedProjectRepository } from "../../../domain/featured/repositories/featured-project.repository.js";
import type { FeaturedProjectFilters } from "../../../domain/featured/types/featured-project.types.js";

export class GetFeaturedProjectsUseCase {
    constructor(
        private readonly repository: FeaturedProjectRepository
    ) {}

    async execute(filters?: FeaturedProjectFilters) {
        return this.repository.findAll(filters);
    }
}