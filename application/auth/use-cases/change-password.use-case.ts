import type { AuthRepository } from
    "../ports/auth.repository.js";

import type { PasswordHasher } from
    "../ports/password-hasher.js";

import type { SessionRepository } from
    "../../../domain/session/repositories/session.repository.js";

import { AdminNotFoundError } from
    "../../admin/errors/admin-not-found.error.js";

import { InvalidCredentialsError } from
    "../errors/invalid-credentials.error.js";

import { validatePassword } from
    "../policies/password.policy.js";


export interface ChangePasswordInput {
    currentPassword: string;
    newPassword: string;
}


export class ChangePasswordUseCase {

    constructor(
        private readonly authRepository: AuthRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly sessionRepository: SessionRepository
    ) {}


    async execute(
        adminId: string,
        input: ChangePasswordInput
    ): Promise<void> {

        const admin =
            await this.authRepository.findById(adminId);

        if (!admin) {
            throw new AdminNotFoundError();
        }


        const validPassword =
            await this.passwordHasher.compare(
                input.currentPassword,
                admin.passwordHash
            );

        if (!validPassword) {
            throw new InvalidCredentialsError();
        }


        validatePassword(input.newPassword);


        const passwordHash =
            await this.passwordHasher.hash(
                input.newPassword
            );


        const updatedAdmin =
            await this.authRepository.updatePassword(
                adminId,
                passwordHash
            );

        if (!updatedAdmin) {
            throw new AdminNotFoundError();
        }


        await this.sessionRepository.revokeAll(adminId);

    }

}