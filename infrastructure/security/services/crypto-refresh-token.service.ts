import { createHash, randomBytes } from "node:crypto";

import type { RefreshTokenService } from
    "../../../application/auth/ports/refresh-token-service.js";

export class CryptoRefreshTokenService implements RefreshTokenService {

    generate(): string {
        return randomBytes(32).toString("base64url");
    }

    async hash(token: string): Promise<string> {
        return createHash("sha256")
            .update(token)
            .digest("hex");
    }
}