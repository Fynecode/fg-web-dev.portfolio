import type { FeaturedProjectRepository } from "../../../domain/featured/repositories/featured-project.repository.js";
import type { FeaturedProjectId } from "../../../domain/featured/types/featured-project.types.js";
import { FeaturedProjectNotFoundError } from "../errors/featured-project-not-found.error.js";

export class UnpublishFeaturedProjectUseCase {
    constructor(
        private readonly repository: FeaturedProjectRepository
    ) {}

    async execute(id: FeaturedProjectId) {
        const project = await this.repository.findById(id);

        if (!project) {
            throw new FeaturedProjectNotFoundError(id);
        }

        project.unpublish();

        await this.repository.update(project);

        return project;
    }
}