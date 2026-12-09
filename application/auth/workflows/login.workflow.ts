import type { AdminRole } from "../../../domain/admin/entities/admin.js";
import type { DeviceInfo } from "../../../domain/session/types/device-info.type.js";

import type { CreateDeviceRecordUseCase } from "../../security/use-cases/create-device-record.use-case.js";
import type { LoginInput, LoginUseCase } from "../use-cases/login.use-case.js";
import type { CreateSessionUseCase } from "../use-cases/create-session.use-case.js";

export interface LoginWorkflowInput extends LoginInput {
    device: DeviceInfo;
    recognitionToken: string | null;
}

export interface LoginWorkflowOutput {
    admin: {
        id: string;
        name: string;
        email: string;
        role: AdminRole;
    };
    accessToken: string;
    refreshToken: string;
    recognitionToken: string | null;
    refreshTokenExpiresAt: Date;
}

export class LoginWorkflow {
    constructor(
        private readonly loginUseCase: LoginUseCase,
        private readonly createDeviceRecordUseCase: CreateDeviceRecordUseCase,
        private readonly createSessionUseCase: CreateSessionUseCase
    ) {}

    async execute(
        input: LoginWorkflowInput
    ): Promise<LoginWorkflowOutput> {
        // 1. Authenticate the admin.
        const admin = await this.loginUseCase.execute({
            email: input.email,
            password: input.password,
        });

        // 2. Recognize the device or register it.
        const { deviceRecord, recognitionToken } =
            await this.createDeviceRecordUseCase.execute({
                adminId: admin.id,
                recognitionToken: input.recognitionToken,
                device: input.device,
            });

        // 3. Create a new session for this device.
        const { session, accessToken, refreshToken } =
            await this.createSessionUseCase.execute({
                adminId: admin.id,
                deviceRecordId: deviceRecord.id,
            });

        const refreshTokenRecord = session.tokens[0];

        if (!refreshTokenRecord) {
            throw new Error(
                "New session does not contain a refresh token."
            );
        }

        return {
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email.toString(),
                role: admin.role,
            },
            accessToken,
            refreshToken,
            recognitionToken,
            refreshTokenExpiresAt: refreshTokenRecord.expiresAt,
        };
    }
}