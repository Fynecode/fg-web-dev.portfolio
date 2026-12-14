
import type { TokenService } from
    "../ports/token-service.js";

import type { SessionRepository } from
    "../../../domain/session/repositories/session.repository.js";

import type { AccessTokenPayload } from
    "../types/access-token-payload.type.js";

import { UnauthenticatedError } from
    "../errors/unauthenticated.error.js";


export class AuthenticateUseCase {

    constructor(
        private readonly tokenService: TokenService,
        private readonly sessionRepository: SessionRepository
    ) {}


    async execute(
        accessToken: string
    ): Promise<AccessTokenPayload> {

        const payload =
            await this.tokenService.verifyAccessToken(
                accessToken
            );

        if (!payload) {
            throw new UnauthenticatedError();
        }


        const session =
            await this.sessionRepository.findById(
                payload.sessionId
            );

        if (
            !session ||
            session.adminId !== payload.adminId ||
            !session.isActive(new Date())
        ) {
            throw new UnauthenticatedError();
        }


        return {
            adminId: session.adminId,
            sessionId: session.id
        };

    }

}