import type { AuthRepository } from
    "../ports/auth.repository.js";

import type { PasswordHasher } from
    "../ports/password-hasher.js";

import type { SessionRepository } from
    "../../../domain/session/repositories/session.repository.js";

import { Email } from
    "../../../domain/admin/value-objects/email.js";

import { AdminNotFoundError } from
    "../../admin/errors/admin-not-found.error.js";

import { InvalidCredentialsError } from
    "../errors/invalid-credentials.error.js";


export interface ChangeEmailInput {
    email: string;
    currentPassword: string;
}


export class ChangeEmailUseCase {

    constructor(
        private readonly authRepository: AuthRepository,
        private readonly passwordHasher: PasswordHasher,
        private readonly sessionRepository: SessionRepository
    ) {}


    async execute(
        adminId: string,
        input: ChangeEmailInput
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


        const email = Email.create(input.email);


        const updatedAdmin =
            await this.authRepository.updateEmail(
                adminId,
                email
            );

        if (!updatedAdmin) {
            throw new AdminNotFoundError();
        }


        await this.sessionRepository.revokeAll(adminId);

    }

}