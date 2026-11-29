import type { FeaturedProject } from "../entities/featured-project.entity.js";

import type {
    FeaturedProjectId,
    FeaturedProjectFilters
} from "../types/featured-project.types.js";

export interface FeaturedProjectRepository {
    create(project: FeaturedProject): Promise<void>;

    update(project: FeaturedProject): Promise<void>;

    findById(id: FeaturedProjectId): Promise<FeaturedProject | null>;

    findAll(
        filters?: FeaturedProjectFilters
    ): Promise<FeaturedProject[]>;

    deleteById(id: FeaturedProjectId): Promise<boolean>;
}
