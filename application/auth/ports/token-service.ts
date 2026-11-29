import type { AccessTokenPayload } from "../types/access-token-payload.type.js";

export interface TokenService {
    generateAccessToken(
        payload: AccessTokenPayload
    ): Promise<string>;

    verifyAccessToken(
        token: string
    ): Promise<AccessTokenPayload | null>;
}