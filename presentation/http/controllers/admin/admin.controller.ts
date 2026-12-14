import type {
    RequestHandler,
    Response
} from "express";


// Application use cases
import type { GetAdminUseCase } from
    "../../../../application/admin/use-cases/get-admin.use-case.js";

import type { UpdateAdminUseCase } from
    "../../../../application/admin/use-cases/update-admin.use-case.js";

import type { ChangeEmailUseCase } from
    "../../../../application/auth/use-cases/change-email.use-case.js";

import type { ChangePasswordUseCase } from
    "../../../../application/auth/use-cases/change-password.use-case.js";


// Application types and errors
import type { AccessTokenPayload } from
    "../../../../application/auth/types/access-token-payload.type.js";

import { UnauthenticatedError } from
    "../../../../application/auth/errors/unauthenticated.error.js";


// Request types
import type {
    UpdateAdminRequest,
    ChangeEmailRequest,
    ChangePasswordRequest
} from "../../validators/admin/admin.validators.js";


// Cookie configuration
import {
    AuthCookieConfig,
    AUTH_COOKIE_NAMES
} from "../../config/auth-cookie.config.js";


export class AdminController {

    constructor(
        private readonly getAdminUseCase: GetAdminUseCase,
        private readonly updateAdminUseCase: UpdateAdminUseCase,
        private readonly changeEmailUseCase: ChangeEmailUseCase,
        private readonly changePasswordUseCase: ChangePasswordUseCase,
        private readonly cookieConfig: AuthCookieConfig
    ) {}


    // Helpers

    private getAuth(res: Response): AccessTokenPayload {

        const auth = res.locals.auth as
            AccessTokenPayload | undefined;

        if (!auth) {
            throw new UnauthenticatedError();
        }

        return auth;

    }


    private getValidated<T>(res: Response): T {

        return res.locals.validated as T;

    }


    private clearAuthCookies(res: Response): void {

        const options =
            this.cookieConfig.getClearCookieOptions();

        res.clearCookie(
            AUTH_COOKIE_NAMES.ACCESS_TOKEN,
            options
        );

        res.clearCookie(
            AUTH_COOKIE_NAMES.REFRESH_TOKEN,
            options
        );

    }


    // Get authenticated administrator

    getMe: RequestHandler = async (_req, res) => {

        const { adminId } = this.getAuth(res);

        const admin =
            await this.getAdminUseCase.execute(adminId);


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            data: admin
        });

    };


    // Update administrator details

    updateMe: RequestHandler = async (_req, res) => {

        const { adminId } = this.getAuth(res);

        const { body } =
            this.getValidated<UpdateAdminRequest>(res);


        const admin =
            await this.updateAdminUseCase.execute(
                adminId,
                body
            );


        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            data: admin
        });

    };


    // Change email

    changeEmail: RequestHandler = async (_req, res) => {

        const { adminId } = this.getAuth(res);

        const { body } =
            this.getValidated<ChangeEmailRequest>(res);


        await this.changeEmailUseCase.execute(
            adminId,
            body
        );


        this.clearAuthCookies(res);

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            message: "Email updated successfully.",
            requiresLogin: true
        });

    };


    // Change password

    changePassword: RequestHandler = async (_req, res) => {

        const { adminId } = this.getAuth(res);

        const { body } =
            this.getValidated<ChangePasswordRequest>(res);


        await this.changePasswordUseCase.execute(
            adminId,
            body
        );


        this.clearAuthCookies(res);

        res.setHeader("Cache-Control", "no-store");

        res.status(200).json({
            success: true,
            message: "Password updated successfully.",
            requiresLogin: true
        });

    };

}