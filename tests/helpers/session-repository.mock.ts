import { vi } from "vitest";

import type { SessionRepository } from
    "../../domain/session/repositories/session.repository.js";


export function createSessionRepositoryMock() {

    return {
        create: vi.fn<SessionRepository["create"]>(),

        findById: vi.fn<SessionRepository["findById"]>(),

        findByTokenHash:
            vi.fn<SessionRepository["findByTokenHash"]>(),

        rotateRefreshToken:
            vi.fn<SessionRepository["rotateRefreshToken"]>(),

        revoke: vi.fn<SessionRepository["revoke"]>()
            .mockResolvedValue(undefined),

        revokeAll: vi.fn<SessionRepository["revokeAll"]>()
            .mockResolvedValue(undefined),

        deleteExpired: vi.fn<SessionRepository["deleteExpired"]>()
            .mockResolvedValue(undefined)

    } satisfies SessionRepository;

}