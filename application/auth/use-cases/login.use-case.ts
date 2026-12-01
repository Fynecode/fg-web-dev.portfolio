import type { Admin } from "../../../domain/admin/entities/admin.js";
import { Email } from "../../../domain/admin/value-objects/email.js";

import type { AuthRepository } from "../ports/auth.repository.js";
import type { PasswordHasher } from "../ports/password-hasher.js";

import { InvalidCredentialsError } from "../errors/invalid-credentials.error.js";

export interface LoginInput {
    email: string;
    password: string;
}

export class LoginUseCase {
    constructor(
        private readonly authRepository: AuthRepository,
        private readonly passwordHasher: PasswordHasher
    ) {}

    async execute(input: LoginInput): Promise<Admin> {
        const email = Email.create(input.email);

        const admin = await this.authRepository.findByEmail(email);

        if (!admin) {
            throw new InvalidCredentialsError();
        }

        const passwordMatches = await this.passwordHasher.compare(
            input.password,
            admin.passwordHash
        );

        if (!passwordMatches) {
            throw new InvalidCredentialsError();
        }

        return admin;
    }
}