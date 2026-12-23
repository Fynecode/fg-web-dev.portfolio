import { vi } from "vitest";

import type { RefreshTokenService } from
    "../../application/auth/ports/refresh-token-service.js";


export function createRefreshTokenServiceMock() {

    return {
        generate: vi.fn<RefreshTokenService["generate"]>(),

        hash: vi.fn<RefreshTokenService["hash"]>()

    } satisfies RefreshTokenService;

}