import type { AdminRepository } from
    "../../../domain/admin/repositories/admin.repository.js";

import { Email } from
    "../../../domain/admin/value-objects/email.js";

import { type AdminRole, Admin } from
    "../../../domain/admin/entities/admin.js";

import type { PasswordHasher } from
    "../../auth/ports/password-hasher.js";

import { validatePassword } from
    "../../auth/policies/password.policy.js";


export interface RegisterAdminInput {
    name: string;
    email: string;
    password: string;
}


export interface RegisterAdminOutput {
    id: string;
    name: string;
    email: string;
    role: AdminRole;
    createdAt: Date;
    updatedAt: Date;
}


export class RegisterAdminUseCase {

    constructor(
        private readonly adminRepository: AdminRepository,
        private readonly passwordHasher: PasswordHasher
    ) {}


    async execute(
        input: RegisterAdminInput
    ): Promise<RegisterAdminOutput> {

        const name = input.name.trim();

        Admin.validateName(name);

        const email = Email.create(input.email);

        validatePassword(input.password);

        const passwordHash =
            await this.passwordHasher.hash(input.password);


        const admin = await this.adminRepository.create({
            name,
            email,
            passwordHash,
            role: "admin"
        });


        return {
            id: admin.id,
            name: admin.name,
            email: admin.email.toString(),
            role: admin.role,
            createdAt: admin.createdAt,
            updatedAt: admin.updatedAt
        };

    }

}