import type { SessionRepository } from
    "../../../domain/session/repositories/session.repository.js";

import type { RefreshTokenRecord } from
    "../../../domain/session/types/refresh-token-record.type.js";

import type { TokenService } from
    "../ports/token-service.js";

import type { RefreshTokenService } from
    "../ports/refresh-token-service.js";

import { UnauthenticatedError } from
    "../errors/unauthenticated.error.js";


export interface RefreshSessionOutput {

    accessToken: string;

    rotatedRefreshToken: {
        token: string;
        expiresAt: Date;
    } | null;

}


export class RefreshSessionUseCase {

    constructor(
        private readonly sessionRepository: SessionRepository,
        private readonly tokenService: TokenService,
        private readonly refreshTokenService: RefreshTokenService
    ) {}


    async execute(
        refreshToken: string
    ): Promise<RefreshSessionOutput> {

        const tokenHash =
            await this.refreshTokenService.hash(
                refreshToken
            );


        const session =
            await this.sessionRepository.findByTokenHash(
                tokenHash
            );

        const now = new Date();


        if (!session || !session.isActive(now)) {
            throw new UnauthenticatedError();
        }


        const token =
            session.findRefreshToken(tokenHash);

        if (!token) {
            throw new UnauthenticatedError();
        }


        // Detect reuse of a consumed refresh token

        if (token.usedAt !== null) {

            await this.sessionRepository.revoke(
                session.id
            );

            throw new UnauthenticatedError();

        }


        // Check token expiration

        if (token.expiresAt.getTime() <= now.getTime()) {
            throw new UnauthenticatedError();
        }


        let rotatedRefreshToken:
            RefreshSessionOutput["rotatedRefreshToken"] = null;


        // Rotate only when required

        if (session.shouldRotateRefreshToken(token, now)) {

            const newRefreshToken =
                this.refreshTokenService.generate();

            const newTokenHash =
                await this.refreshTokenService.hash(
                    newRefreshToken
                );


            const newTokenRecord: RefreshTokenRecord = {
                hash: newTokenHash,
                createdAt: now,
                rotateAt: session.expiresAt,
                expiresAt: session.expiresAt,
                usedAt: null
            };


            const result =
                await this.sessionRepository.rotateRefreshToken(
                    tokenHash,
                    newTokenRecord
                );


            if (result.status !== "rotated") {
                throw new UnauthenticatedError();
            }


            rotatedRefreshToken = {
                token: newRefreshToken,
                expiresAt: newTokenRecord.expiresAt
            };

        }


        // Issue a new access token

        const accessToken =
            await this.tokenService.generateAccessToken({
                adminId: session.adminId,
                sessionId: session.id
            });


        return {
            accessToken,
            rotatedRefreshToken
        };

    }

}