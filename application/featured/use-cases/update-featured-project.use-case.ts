import type { FeaturedProjectRepository } from "../../../domain/featured/repositories/featured-project.repository.js";

import type {
    FeaturedProjectId,
    UpdateFeaturedProjectDetails
} from "../../../domain/featured/types/featured-project.types.js";

import { FeaturedProjectNotFoundError } from "../errors/featured-project-not-found.error.js";

export class UpdateFeaturedProjectUseCase {
    constructor(
        private readonly repository: FeaturedProjectRepository
    ) {}

    async execute(
        id: FeaturedProjectId,
        input: UpdateFeaturedProjectDetails
    ) {
        const project = await this.repository.findById(id);

        if (!project) {
            throw new FeaturedProjectNotFoundError(id);
        }

        project.updateDetails(input);

        await this.repository.update(project);

        return project;
    }
}
