import jwt from "jsonwebtoken";

import type { TokenService } from
    "../../../application/auth/ports/token-service.js";

import type { AccessTokenPayload } from
    "../../../application/auth/types/access-token-payload.type.js";

import { SESSION_POLICY } from
    "../../../domain/session/policies/session.policy.js";


export class JwtTokenService implements TokenService {

    constructor(
        private readonly secret: string
    ) {
        if (!secret.trim()) {
            throw new Error("JWT access-token secret is required.");
        }
    }


    async generateAccessToken(
        payload: AccessTokenPayload
    ): Promise<string> {

        return jwt.sign(
            {
                adminId: payload.adminId,
                sessionId: payload.sessionId,
            },
            this.secret,
            {
                algorithm: "HS256",
                expiresIn:
                    SESSION_POLICY.ACCESS_TOKEN_LIFETIME_MS / 1000,
            }
        );
    }


    async verifyAccessToken(
        token: string
    ): Promise<AccessTokenPayload | null> {

        try {
            const decoded = jwt.verify(
                token,
                this.secret,
                {
                    algorithms: ["HS256"],
                }
            );

            if (
                typeof decoded === "string" ||
                typeof decoded.adminId !== "string" ||
                typeof decoded.sessionId !== "string" ||
                typeof decoded.exp !== "number" ||
                !decoded.adminId.trim() ||
                !decoded.sessionId.trim()
            ) {
                return null;
            }

            return {
                adminId: decoded.adminId,
                sessionId: decoded.sessionId,
            };

        } catch {
            return null;
        }
    }
}