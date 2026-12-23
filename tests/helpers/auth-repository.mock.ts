import { vi } from "vitest";

import type { AuthRepository } from
    "../../application/auth/ports/auth.repository.js";


export function createAuthRepositoryMock() {

    return {
        findByEmail: vi.fn<AuthRepository["findByEmail"]>(),
        findById: vi.fn<AuthRepository["findById"]>(),
        updateEmail: vi.fn<AuthRepository["updateEmail"]>(),
        updatePassword: vi.fn<AuthRepository["updatePassword"]>()
    } satisfies AuthRepository;

}