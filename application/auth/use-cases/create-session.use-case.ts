import type { Session } from
    "../../../domain/session/entities/session.entity.js";

import type { SessionRepository } from
    "../../../domain/session/repositories/session.repository.js";

import type { RefreshTokenRecord } from
    "../../../domain/session/types/refresh-token-record.type.js";

import { SESSION_POLICY } from
    "../../../domain/session/policies/session.policy.js";

import type { TokenService } from
    "../ports/token-service.js";

import type { RefreshTokenService } from
    "../ports/refresh-token-service.js";


export interface CreateSessionInput {
    adminId: string;
    deviceRecordId: string;
}


export interface CreateSessionOutput {
    session: Session;
    accessToken: string;
    refreshToken: string;
}


export class CreateSessionUseCase {

    constructor(
        private readonly sessionRepository: SessionRepository,
        private readonly tokenService: TokenService,
        private readonly refreshTokenService: RefreshTokenService
    ) {}


    async execute(
        input: CreateSessionInput
    ): Promise<CreateSessionOutput> {

        const now = new Date();

        const sessionExpiresAt = new Date(
            now.getTime() +
            SESSION_POLICY.SESSION_LIFETIME_MS
        );

        const rotateAt = new Date(
            now.getTime() +
            SESSION_POLICY.REFRESH_TOKEN_LIFETIME_MS
        );

        const refreshTokenExpiresAt = new Date(
            Math.min(
                rotateAt.getTime() +
                SESSION_POLICY.REFRESH_TOKEN_ROTATION_WINDOW_MS,
                sessionExpiresAt.getTime()
            )
        );


        const refreshToken =
            this.refreshTokenService.generate();

        const refreshTokenHash =
            await this.refreshTokenService.hash(refreshToken);


        const refreshTokenRecord: RefreshTokenRecord = {
            hash: refreshTokenHash,
            createdAt: now,
            rotateAt,
            expiresAt: refreshTokenExpiresAt,
            usedAt: null,
        };


        const session = await this.sessionRepository.create({
            adminId: input.adminId,
            deviceRecordId: input.deviceRecordId,
            tokens: [refreshTokenRecord],
            expiresAt: sessionExpiresAt,
            revokedAt: null,
        });


        const accessToken =
            await this.tokenService.generateAccessToken({
                adminId: input.adminId,
                sessionId: session.id,
            });


        return {
            session,
            accessToken,
            refreshToken,
        };
    }
}
