
// Infrastructure repositories
import { MongooseAuthRepository } from
    "../infrastructure/persistence/mongoose/admin/mongoose-auth.repository.js";

import { MongooseDeviceRecordRepository } from
    "../infrastructure/persistence/mongoose/security/mongoose-device-record.repository.js";

import { MongooseSessionRepository } from
    "../infrastructure/persistence/mongoose/session/mongoose-session.repository.js";


// Infrastructure services
import { BcryptPasswordHasher } from
    "../infrastructure/security/services/bcrypt-password-hasher.service.js";

import { CryptoDeviceTokenService } from
    "../infrastructure/security/services/crypto-device-token.service.js";

import { CryptoRefreshTokenService } from
    "../infrastructure/security/services/crypto-refresh-token.service.js";

import { JwtTokenService } from
    "../infrastructure/security/services/jwt-token.service.js";


// Application use cases
import { LoginUseCase } from
    "../application/auth/use-cases/login.use-case.js";

import { CreateDeviceRecordUseCase } from
    "../application/security/use-cases/create-device-record.use-case.js";

import { CreateSessionUseCase } from
    "../application/auth/use-cases/create-session.use-case.js";

import { AuthenticateUseCase } from
    "../application/auth/use-cases/authenticate.use-case.js";

import { createAuthenticateMiddleware } from
    "../presentation/http/middleware/authenticate.middleware.js";

import { RefreshSessionUseCase } from
    "../application/auth/use-cases/refresh-session.use-case.js";

import { LogoutUseCase } from
    "../application/auth/use-cases/logout.use-case.js";

import { SessionController } from
    "../presentation/http/controllers/auth/session.controller.js";

// Application workflows
import { LoginWorkflow } from
    "../application/auth/workflows/login.workflow.js";


// Presentation
import { LoginController } from
    "../presentation/http/controllers/auth/login.controller.js";

import { AuthCookieConfig } from
    "../presentation/http/config/auth-cookie.config.js";


export interface AuthCompositionConfig {
    accessTokenSecret: string;
    isProduction: boolean;
}

export function createAuthComposition(
    config: AuthCompositionConfig
) {

    // 1. Repositories
    const authRepository =
        new MongooseAuthRepository();

    const deviceRecordRepository =
        new MongooseDeviceRecordRepository();

    const sessionRepository =
        new MongooseSessionRepository();


    // 2. Services
    const passwordHasher =
        new BcryptPasswordHasher();

    const deviceTokenService =
        new CryptoDeviceTokenService();

    const refreshTokenService =
        new CryptoRefreshTokenService();

    const tokenService =
        new JwtTokenService(config.accessTokenSecret);


    // 3. Use cases
    const loginUseCase = new LoginUseCase(
        authRepository,
        passwordHasher
    );

    const createDeviceRecordUseCase =
        new CreateDeviceRecordUseCase(
            deviceRecordRepository,
            deviceTokenService
        );

    const createSessionUseCase =
        new CreateSessionUseCase(
            sessionRepository,
            tokenService,
            refreshTokenService
        );

    const authenticateUseCase = new AuthenticateUseCase(
        tokenService,
        sessionRepository
    );


    const refreshSessionUseCase = new RefreshSessionUseCase(
        sessionRepository,
        tokenService,
        refreshTokenService
    );


    const logoutUseCase = new LogoutUseCase(
        sessionRepository,
        refreshTokenService
    );


    // 4. Workflows
    const loginWorkflow = new LoginWorkflow(
        loginUseCase,
        createDeviceRecordUseCase,
        createSessionUseCase
    );


    // 5. Presentation configuration
    const cookieConfig = new AuthCookieConfig(
        config.isProduction
    );


    // 6. Controllers
    const loginController = new LoginController(
        loginWorkflow,
        cookieConfig
    );

    const authenticate = createAuthenticateMiddleware(
        authenticateUseCase
    );

    const sessionController = new SessionController(
        refreshSessionUseCase,
        logoutUseCase,
        cookieConfig
    );

    return {
        loginController,
        sessionController,
        authenticate
    };
}