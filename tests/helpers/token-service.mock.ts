import { vi } from "vitest";

import type { TokenService } from
    "../../application/auth/ports/token-service.js";


export function createTokenServiceMock() {

    return {
        generateAccessToken:
            vi.fn<TokenService["generateAccessToken"]>(),

        verifyAccessToken:
            vi.fn<TokenService["verifyAccessToken"]>()

    } satisfies TokenService;

}