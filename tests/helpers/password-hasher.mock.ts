import { vi } from "vitest";

import type { PasswordHasher } from
    "../../application/auth/ports/password-hasher.js";


export function createPasswordHasherMock() {

    return {

        hash: vi.fn<PasswordHasher["hash"]>(),

        compare: vi.fn<PasswordHasher["compare"]>()

    } satisfies PasswordHasher;

}