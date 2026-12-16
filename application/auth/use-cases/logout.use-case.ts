import type { SessionRepository } from
    "../../../domain/session/repositories/session.repository.js";

import type { RefreshTokenService } from
    "../ports/refresh-token-service.js";


export class LogoutUseCase {

    constructor(
        private readonly sessionRepository: SessionRepository,
        private readonly refreshTokenService: RefreshTokenService
    ) {}


    async execute(
        refreshToken: string
    ): Promise<void> {

        const tokenHash =
            await this.refreshTokenService.hash(
                refreshToken
            );


        const session =
            await this.sessionRepository.findByTokenHash(
                tokenHash
            );


        if (!session || session.isRevoked()) {
            return;
        }


        await this.sessionRepository.revoke(
            session.id
        );

    }

}