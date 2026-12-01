import type { Session } from "../../../domain/session/entities/session.entity.js";
import type { SessionRepository } from "../../../domain/session/repositories/session.repository.js";
import type { RefreshTokenRecord } from "../../../domain/session/types/refresh-token-record.type.js";

import type { TokenService } from "../ports/token-service.js";
import type { RefreshTokenService } from "../ports/refresh-token-service.js";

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

        // Generate the initial refresh token.
        const refreshToken = this.refreshTokenService.generate();
        const refreshTokenHash =
            await this.refreshTokenService.hash(refreshToken);

        // The refresh token expires after two hours.
        const refreshTokenRecord: RefreshTokenRecord = {
            hash: refreshTokenHash,
            createdAt: now,
            expiresAt: new Date(now.getTime() + 2 * 60 * 60 * 1000),
            usedAt: null,
        };

        // The session has an absolute lifetime of three hours.
        const session = await this.sessionRepository.create({
            adminId: input.adminId,
            deviceRecordId: input.deviceRecordId,
            tokens: [refreshTokenRecord],
            expiresAt: new Date(now.getTime() + 3 * 60 * 60 * 1000),
            revokedAt: null,
        });

        // The database-generated session ID is now available.
        const accessToken = await this.tokenService.generateAccessToken({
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