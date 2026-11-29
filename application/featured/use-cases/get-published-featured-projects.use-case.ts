import type { FeaturedProjectRepository } from "../../../domain/featured/repositories/featured-project.repository.js";

export class GetPublishedFeaturedProjectsUseCase {
    constructor(
        private readonly repository: FeaturedProjectRepository
    ) {}

    async execute() {
        return this.repository.findAll({
            status: "published"
        });
    }
}