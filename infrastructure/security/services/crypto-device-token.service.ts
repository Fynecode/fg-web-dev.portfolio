import { createHash, randomBytes } from "node:crypto";
import type { DeviceTokenService } from
    "../../../application/security/ports/device-token-service.js";

export class CryptoDeviceTokenService implements DeviceTokenService {
    generate(): string {
        return randomBytes(32).toString("base64url");
    }

    hash(token: string): string {
        return createHash("sha256")
            .update(token)
            .digest("hex");
    }
}