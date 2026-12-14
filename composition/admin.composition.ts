// Infrastructure repositories
import { MongooseAdminRepository } from
    "../infrastructure/persistence/mongoose/admin/mongoose-admin.repository.js";

import { MongooseAuthRepository } from
    "../infrastructure/persistence/mongoose/admin/mongoose-auth.repository.js";

import { MongooseSessionRepository } from
    "../infrastructure/persistence/mongoose/session/mongoose-session.repository.js";


// Infrastructure services
import { BcryptPasswordHasher } from
    "../infrastructure/security/services/bcrypt-password-hasher.service.js";


// Administrator use cases
import { RegisterAdminUseCase } from
    "../application/admin/use-cases/register-admin.use-case.js";

import { GetAdminUseCase } from
    "../application/admin/use-cases/get-admin.use-case.js";

import { UpdateAdminUseCase } from
    "../application/admin/use-cases/update-admin.use-case.js";


// Authentication use cases
import { ChangeEmailUseCase } from
    "../application/auth/use-cases/change-email.use-case.js";

import { ChangePasswordUseCase } from
    "../application/auth/use-cases/change-password.use-case.js";


// Presentation
import { AdminController } from
    "../presentation/http/controllers/admin/admin.controller.js";

import { AuthCookieConfig } from
    "../presentation/http/config/auth-cookie.config.js";


export interface AdminCompositionConfig {
    isProduction: boolean;
}


export function createAdminComposition(
    config: AdminCompositionConfig = {
        isProduction: false
    }
) {

    // 1. Repositories

    const adminRepository =
        new MongooseAdminRepository();

    const authRepository =
        new MongooseAuthRepository();

    const sessionRepository =
        new MongooseSessionRepository();


    // 2. Services

    const passwordHasher =
        new BcryptPasswordHasher();


    // 3. Administrator use cases

    const registerAdminUseCase =
        new RegisterAdminUseCase(
            adminRepository,
            passwordHasher
        );

    const getAdminUseCase =
        new GetAdminUseCase(adminRepository);

    const updateAdminUseCase =
        new UpdateAdminUseCase(adminRepository);


    // 4. Authentication use cases

    const changeEmailUseCase =
        new ChangeEmailUseCase(
            authRepository,
            passwordHasher,
            sessionRepository
        );

    const changePasswordUseCase =
        new ChangePasswordUseCase(
            authRepository,
            passwordHasher,
            sessionRepository
        );


    // 5. Presentation configuration

    const cookieConfig = new AuthCookieConfig(
        config.isProduction
    );


    // 6. Controller

    const adminController = new AdminController(
        getAdminUseCase,
        updateAdminUseCase,
        changeEmailUseCase,
        changePasswordUseCase,
        cookieConfig
    );


    return {
        registerAdminUseCase,
        adminController
    };

}