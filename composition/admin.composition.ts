import { MongooseAdminRepository } from
    "../infrastructure/persistence/mongoose/admin/mongoose-admin.repository.js";

import { BcryptPasswordHasher } from
    "../infrastructure/security/services/bcrypt-password-hasher.service.js";

import { RegisterAdminUseCase } from
    "../application/admin/use-cases/register-admin.use-case.js";


export function createAdminComposition() {

    const adminRepository =
        new MongooseAdminRepository();

    const passwordHasher =
        new BcryptPasswordHasher();


    const registerAdminUseCase =
        new RegisterAdminUseCase(
            adminRepository,
            passwordHasher
        );


    return {
        registerAdminUseCase
    };

}