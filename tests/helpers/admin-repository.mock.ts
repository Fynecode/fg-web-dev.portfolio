import { vi } from "vitest";

import type { AdminRepository } from
    "../../domain/admin/repositories/admin.repository.js";


export function createAdminRepositoryMock() {

    return {

        findById: vi.fn<AdminRepository["findById"]>(),

        create: vi.fn<AdminRepository["create"]>(),

        update: vi.fn<AdminRepository["update"]>()

    } satisfies AdminRepository;

}