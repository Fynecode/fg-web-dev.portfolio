import {
    describe, it, expect,
    beforeEach, afterEach, vi
} from "vitest";

import { LoginWorkflow } from
    "../../../../application/auth/workflows/login.workflow.js";

import { LoginUseCase } from
    "../../../../application/auth/use-cases/login.use-case.js";

import { CreateSessionUseCase } from
    "../../../../application/auth/use-cases/create-session.use-case.js";

import { CreateDeviceRecordUseCase } from
    "../../../../application/security/use-cases/create-device-record.use-case.js";

import { InvalidCredentialsError } from
    "../../../../application/auth/errors/invalid-credentials.error.js";

import { createAdmin } from
    "../../../fixtures/admin.fixture.js";

import { createSession } from
    "../../../fixtures/session.fixture.js";

import {
    createDeviceInfo,
    createDeviceRecord
} from "../../../fixtures/device-record.fixture.js";

import { createAuthRepositoryMock } from
    "../../../helpers/auth-repository.mock.js";

import { createPasswordHasherMock } from
    "../../../helpers/password-hasher.mock.js";

import { createDeviceRecordRepositoryMock } from
    "../../../helpers/device-record-repository.mock.js";

import { createDeviceTokenServiceMock } from
    "../../../helpers/device-token-service.mock.js";

import { createSessionRepositoryMock } from
    "../../../helpers/session-repository.mock.js";

import { createTokenServiceMock } from
    "../../../helpers/token-service.mock.js";

import { createRefreshTokenServiceMock } from
    "../../../helpers/refresh-token-service.mock.js";


describe("LoginWorkflow", () => {

    let authRepository: ReturnType<typeof createAuthRepositoryMock>;

    let passwordHasher: ReturnType<typeof createPasswordHasherMock>;

    let deviceRepository: ReturnType<
        typeof createDeviceRecordRepositoryMock
    >;

    let deviceTokenService: ReturnType<
        typeof createDeviceTokenServiceMock
    >;

    let sessionRepository: ReturnType<
        typeof createSessionRepositoryMock
    >;

    let tokenService: ReturnType<typeof createTokenServiceMock>;

    let refreshTokenService: ReturnType<
        typeof createRefreshTokenServiceMock
    >;

    let workflow: LoginWorkflow;

    const input = {

        email: "admin@example.com",

        password: "ValidPassword123",

        device: createDeviceInfo(),

        recognitionToken: null

    };


    beforeEach(() => {

        vi.useFakeTimers();

        vi.setSystemTime(
            new Date("2026-01-01T10:00:00Z")
        );

        authRepository = createAuthRepositoryMock();

        passwordHasher = createPasswordHasherMock();

        deviceRepository = createDeviceRecordRepositoryMock();

        deviceTokenService = createDeviceTokenServiceMock();

        sessionRepository = createSessionRepositoryMock();

        tokenService = createTokenServiceMock();

        refreshTokenService = createRefreshTokenServiceMock();


        const loginUseCase = new LoginUseCase(
            authRepository,
            passwordHasher
        );

        const createDeviceRecordUseCase =
            new CreateDeviceRecordUseCase(
                deviceRepository,
                deviceTokenService
            );

        const createSessionUseCase = new CreateSessionUseCase(
            sessionRepository,
            tokenService,
            refreshTokenService
        );


        workflow = new LoginWorkflow(
            loginUseCase,
            createDeviceRecordUseCase,
            createSessionUseCase
        );


        authRepository.findByEmail.mockResolvedValue(
            createAdmin()
        );

        passwordHasher.compare.mockResolvedValue(true);

        deviceTokenService.generate.mockReturnValue(
            "device-token"
        );

        deviceTokenService.hash.mockReturnValue(
            "device-token-hash"
        );

        deviceRepository.create.mockResolvedValue(
            createDeviceRecord()
        );

        sessionRepository.create.mockResolvedValue(
            createSession()
        );

        refreshTokenService.generate.mockReturnValue(
            "refresh-token"
        );

        refreshTokenService.hash.mockResolvedValue(
            "refresh-token-hash-001"
        );

        tokenService.generateAccessToken.mockResolvedValue(
            "access-token"
        );

    });


    afterEach(() => {

        vi.useRealTimers();

    });


    describe("Successful login", () => {

        it("should authenticate and establish a session for a new device", async () => {

            const result = await workflow.execute(input);

            expect(result).toEqual({

                admin: {

                    id: "admin-001",

                    name: "Test Administrator",

                    email: "admin@example.com",

                    role: "admin"

                },

                accessToken: "access-token",

                refreshToken: "refresh-token",

                recognitionToken: "device-token",

                refreshTokenExpiresAt:
                    new Date("2026-01-01T12:05:00Z")

            });

            expect(deviceRepository.create)
                .toHaveBeenCalledOnce();

            expect(sessionRepository.create)
                .toHaveBeenCalledOnce();

        });


        it("should establish a new session for a recognized device", async () => {

            deviceRepository.findByTokenHash.mockResolvedValue(
                createDeviceRecord()
            );

            const result = await workflow.execute({

                ...input,

                recognitionToken: "existing-device-token"

            });

            expect(result.recognitionToken).toBeNull();

            expect(deviceRepository.create)
                .not.toHaveBeenCalled();

            expect(deviceRepository.updateDevice)
                .toHaveBeenCalledOnce();

            expect(sessionRepository.create)
                .toHaveBeenCalledOnce();

        });


        it("should associate the session with the authenticated admin and device", async () => {

            const admin = createAdmin({
                id: "admin-002"
            });

            const deviceRecord = createDeviceRecord({

                id: "device-002",

                adminId: admin.id

            });

            const session = createSession({

                id: "session-002",

                adminId: admin.id,

                deviceRecordId: deviceRecord.id

            });

            authRepository.findByEmail.mockResolvedValue(admin);

            deviceRepository.create.mockResolvedValue(deviceRecord);

            sessionRepository.create.mockResolvedValue(session);

            await workflow.execute(input);

            expect(deviceRepository.create)
                .toHaveBeenCalledWith(
                    expect.objectContaining({
                        adminId: admin.id
                    })
                );

            expect(sessionRepository.create)
                .toHaveBeenCalledWith(
                    expect.objectContaining({

                        adminId: admin.id,

                        deviceRecordId: deviceRecord.id

                    })
                );

            expect(tokenService.generateAccessToken)
                .toHaveBeenCalledWith({

                    adminId: admin.id,

                    sessionId: session.id

                });

        });


        it("should exclude credentials from the administrator output", async () => {

            const result = await workflow.execute(input);

            expect(result.admin)
                .not.toHaveProperty("passwordHash");

            expect(result.admin)
                .not.toHaveProperty("password");

        });


        it("should return the persisted refresh token expiration", async () => {

            const session = createSession();

            sessionRepository.create.mockResolvedValue(session);

            const result = await workflow.execute(input);

            expect(result.refreshTokenExpiresAt)
                .toEqual(session.tokens[0]?.expiresAt);

        });


        it("should execute the workflow in the correct order", async () => {

            const operations: string[] = [];

            passwordHasher.compare.mockImplementation(async () => {

                operations.push("authenticate");

                return true;

            });

            deviceRepository.create.mockImplementation(async () => {

                operations.push("device");

                return createDeviceRecord();

            });

            sessionRepository.create.mockImplementation(async () => {

                operations.push("session");

                return createSession();

            });

            tokenService.generateAccessToken.mockImplementation(async () => {

                operations.push("access-token");

                return "access-token";

            });

            await workflow.execute(input);

            expect(operations).toEqual([

                "authenticate",

                "device",

                "session",

                "access-token"

            ]);

        });

    });


    describe("Failed login", () => {

        it("should stop when the administrator does not exist", async () => {

            authRepository.findByEmail.mockResolvedValue(null);

            await expect(
                workflow.execute(input)
            ).rejects.toThrow(InvalidCredentialsError);

            expect(deviceRepository.create)
                .not.toHaveBeenCalled();

            expect(sessionRepository.create)
                .not.toHaveBeenCalled();

        });


        it("should stop when the password is incorrect", async () => {

            passwordHasher.compare.mockResolvedValue(false);

            await expect(
                workflow.execute(input)
            ).rejects.toThrow(InvalidCredentialsError);

            expect(deviceRepository.create)
                .not.toHaveBeenCalled();

            expect(deviceRepository.findByTokenHash)
                .not.toHaveBeenCalled();

            expect(sessionRepository.create)
                .not.toHaveBeenCalled();

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should not create a session when device registration fails", async () => {

            const error = new Error("Device registration failed");

            deviceRepository.create.mockRejectedValue(error);

            await expect(
                workflow.execute(input)
            ).rejects.toBe(error);

            expect(sessionRepository.create)
                .not.toHaveBeenCalled();

        });


        it("should not issue tokens when session persistence fails", async () => {

            const error = new Error("Session creation failed");

            sessionRepository.create.mockRejectedValue(error);

            await expect(
                workflow.execute(input)
            ).rejects.toBe(error);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should reject a persisted session without a refresh token", async () => {

            sessionRepository.create.mockResolvedValue(
                createSession({
                    tokens: []
                })
            );

            await expect(
                workflow.execute(input)
            ).rejects.toThrow(
                "New session does not contain a refresh token."
            );

        });


        it("should propagate access token generation failures", async () => {

            const error = new Error("Token generation failed");

            tokenService.generateAccessToken.mockRejectedValue(error);

            await expect(
                workflow.execute(input)
            ).rejects.toBe(error);

        });

    });

});