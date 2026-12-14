import type { FeaturedProject } from
    "../entities/featured-project.entity.js";

import type {
    FeaturedProjectId,
    FeaturedProjectFilters,
    NewFeaturedProjectData
} from "../types/featured-project.types.js";

export interface FeaturedProjectRepository {

    create(
        data: NewFeaturedProjectData
    ): Promise<FeaturedProject>;

    update(
        project: FeaturedProject
    ): Promise<FeaturedProject | null>;

    findById(
        id: FeaturedProjectId
    ): Promise<FeaturedProject | null>;

    findAll(
        filters?: FeaturedProjectFilters
    ): Promise<FeaturedProject[]>;

    deleteById(
        id: FeaturedProjectId
    ): Promise<boolean>;

}