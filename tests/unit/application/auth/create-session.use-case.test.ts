import {
    describe, it, expect,
    beforeEach, afterEach, vi
} from "vitest";

import { CreateSessionUseCase } from
    "../../../../application/auth/use-cases/create-session.use-case.js";

import { createSession } from
    "../../../fixtures/session.fixture.js";

import { createSessionRepositoryMock } from
    "../../../helpers/session-repository.mock.js";

import { createTokenServiceMock } from
    "../../../helpers/token-service.mock.js";

import { createRefreshTokenServiceMock } from
    "../../../helpers/refresh-token-service.mock.js";


describe("CreateSessionUseCase", () => {

    let repository: ReturnType<typeof createSessionRepositoryMock>;

    let tokenService: ReturnType<typeof createTokenServiceMock>;

    let refreshTokenService: ReturnType<
        typeof createRefreshTokenServiceMock
    >;

    let useCase: CreateSessionUseCase;

    const input = {
        adminId: "admin-001",
        deviceRecordId: "device-001"
    };

    const now = new Date("2026-01-01T10:00:00Z");


    beforeEach(() => {

        vi.useFakeTimers();
        vi.setSystemTime(now);

        repository = createSessionRepositoryMock();

        tokenService = createTokenServiceMock();

        refreshTokenService = createRefreshTokenServiceMock();

        useCase = new CreateSessionUseCase(
            repository,
            tokenService,
            refreshTokenService
        );

        refreshTokenService.generate
            .mockReturnValue("raw-refresh-token");

        refreshTokenService.hash
            .mockResolvedValue("refresh-token-hash-001");

        tokenService.generateAccessToken
            .mockResolvedValue("access-token");

        repository.create.mockResolvedValue(createSession());

    });


    afterEach(() => {

        vi.useRealTimers();

    });


    it("should create a session for the supplied admin and device", async () => {

        await useCase.execute(input);

        expect(repository.create).toHaveBeenCalledWith(
            expect.objectContaining({
                ...input,
                revokedAt: null
            })
        );

    });


    it("should establish a four-hour session lifetime", async () => {

        await useCase.execute(input);

        const [data] = repository.create.mock.calls[0]!;

        expect(data.expiresAt).toEqual(
            new Date("2026-01-01T14:00:00Z")
        );

    });


    it("should persist exactly one initial refresh token", async () => {

        await useCase.execute(input);

        const [data] = repository.create.mock.calls[0]!;

        expect(data.tokens).toHaveLength(1);

        expect(data.tokens[0]).toEqual({

            hash: "refresh-token-hash-001",

            createdAt: now,

            rotateAt: new Date("2026-01-01T12:00:00Z"),

            expiresAt: new Date("2026-01-01T12:05:00Z"),

            usedAt: null

        });

    });


    it("should hash the generated refresh token", async () => {

        await useCase.execute(input);

        expect(refreshTokenService.generate)
            .toHaveBeenCalledOnce();

        expect(refreshTokenService.hash)
            .toHaveBeenCalledWith("raw-refresh-token");

        const [data] = repository.create.mock.calls[0]!;

        expect(data.tokens[0]?.hash)
            .not.toBe("raw-refresh-token");

    });


    it("should generate an access token using the persisted session ID", async () => {

        const session = createSession({
            id: "database-generated-id"
        });

        repository.create.mockResolvedValue(session);

        await useCase.execute(input);

        expect(tokenService.generateAccessToken)
            .toHaveBeenCalledWith({

                adminId: input.adminId,

                sessionId: session.id

            });

    });


    it("should return the session and both raw tokens", async () => {

        const session = createSession();

        repository.create.mockResolvedValue(session);

        expect(await useCase.execute(input)).toEqual({

            session,

            accessToken: "access-token",

            refreshToken: "raw-refresh-token"

        });

    });


    it("should not persist a session when hashing fails", async () => {

        const error = new Error("Hashing failed");

        refreshTokenService.hash.mockRejectedValue(error);

        await expect(
            useCase.execute(input)
        ).rejects.toBe(error);

        expect(repository.create).not.toHaveBeenCalled();

        expect(tokenService.generateAccessToken)
            .not.toHaveBeenCalled();

    });


    it("should not issue an access token when persistence fails", async () => {

        const error = new Error("Database unavailable");

        repository.create.mockRejectedValue(error);

        await expect(
            useCase.execute(input)
        ).rejects.toBe(error);

        expect(tokenService.generateAccessToken)
            .not.toHaveBeenCalled();

    });


    it("should propagate access token generation failures", async () => {

        const error = new Error("Token generation failed");

        tokenService.generateAccessToken.mockRejectedValue(error);

        await expect(
            useCase.execute(input)
        ).rejects.toBe(error);

        expect(repository.create).toHaveBeenCalledOnce();

    });

});