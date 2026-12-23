import { vi } from "vitest";

import type { FeaturedProjectRepository } from
    "../../domain/featured/repositories/featured-project.repository.js";


export function createFeaturedProjectRepositoryMock() {

    return {

        create: vi.fn<FeaturedProjectRepository["create"]>(),

        update: vi.fn<FeaturedProjectRepository["update"]>(),

        findById: vi.fn<FeaturedProjectRepository["findById"]>(),

        findAll: vi.fn<FeaturedProjectRepository["findAll"]>(),

        deleteById: vi.fn<FeaturedProjectRepository["deleteById"]>()

    } satisfies FeaturedProjectRepository;

}