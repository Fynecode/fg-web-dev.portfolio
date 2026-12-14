import type { FeaturedProjectRepository } from
    "../../../domain/featured/repositories/featured-project.repository.js";

import type { FeaturedProject } from
    "../../../domain/featured/entities/featured-project.entity.js";

import type {
    FeaturedProjectId,
    UpdateFeaturedProjectDetails
} from "../../../domain/featured/types/featured-project.types.js";

import { FeaturedProjectNotFoundError } from
    "../errors/featured-project-not-found.error.js";

export class UpdateFeaturedProjectUseCase {

    constructor(
        private readonly repository: FeaturedProjectRepository
    ) {}


    async execute(
        id: FeaturedProjectId,
        input: UpdateFeaturedProjectDetails
    ): Promise<FeaturedProject> {

        const project = await this.repository.findById(id);

        if (!project) {
            throw new FeaturedProjectNotFoundError(id);
        }

        project.updateDetails(input);

        const updatedProject =
            await this.repository.update(project);

        if (!updatedProject) {
            throw new FeaturedProjectNotFoundError(id);
        }

        return updatedProject;

    }

}