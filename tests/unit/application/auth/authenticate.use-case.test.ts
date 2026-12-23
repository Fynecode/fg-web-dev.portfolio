import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
    vi
} from "vitest";

import { AuthenticateUseCase } from
    "../../../../application/auth/use-cases/authenticate.use-case.js";

import { UnauthenticatedError } from
    "../../../../application/auth/errors/unauthenticated.error.js";

import { createSession } from
    "../../../fixtures/session.fixture.js";

import { createSessionRepositoryMock } from
    "../../../helpers/session-repository.mock.js";

import { createTokenServiceMock } from
    "../../../helpers/token-service.mock.js";


describe("AuthenticateUseCase", () => {

    let repository: ReturnType<typeof createSessionRepositoryMock>;

    let tokenService: ReturnType<typeof createTokenServiceMock>;

    let useCase: AuthenticateUseCase;

    const accessToken = "test-access-token";

    const payload = {
        adminId: "admin-001",
        sessionId: "session-001"
    };


    beforeEach(() => {

        vi.useFakeTimers();

        vi.setSystemTime(
            new Date("2026-01-01T11:00:00Z")
        );

        repository = createSessionRepositoryMock();

        tokenService = createTokenServiceMock();

        useCase = new AuthenticateUseCase(
            tokenService,
            repository
        );

        tokenService.verifyAccessToken.mockResolvedValue(payload);

    });


    afterEach(() => {

        vi.useRealTimers();

    });


    it("should authenticate a valid token and active session", async () => {

        repository.findById.mockResolvedValue(createSession());

        const result = await useCase.execute(accessToken);

        expect(result).toEqual(payload);

        expect(tokenService.verifyAccessToken)
            .toHaveBeenCalledWith(accessToken);

        expect(repository.findById)
            .toHaveBeenCalledWith(payload.sessionId);

    });


    it("should reject an invalid access token", async () => {

        tokenService.verifyAccessToken.mockResolvedValue(null);

        await expect(
            useCase.execute(accessToken)
        ).rejects.toThrow(UnauthenticatedError);

        expect(repository.findById).not.toHaveBeenCalled();

    });


    it("should reject a missing session", async () => {

        repository.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(accessToken)
        ).rejects.toThrow(UnauthenticatedError);

    });


    it("should reject a session belonging to another admin", async () => {

        repository.findById.mockResolvedValue(
            createSession({
                adminId: "admin-002"
            })
        );

        await expect(
            useCase.execute(accessToken)
        ).rejects.toThrow(UnauthenticatedError);

    });


    it("should reject an expired session", async () => {

        repository.findById.mockResolvedValue(
            createSession({
                expiresAt: new Date("2026-01-01T10:59:59Z")
            })
        );

        await expect(
            useCase.execute(accessToken)
        ).rejects.toThrow(UnauthenticatedError);

    });


    it("should reject a session at its exact expiration time", async () => {

        repository.findById.mockResolvedValue(createSession());

        vi.setSystemTime(
            new Date("2026-01-01T14:00:00Z")
        );

        await expect(
            useCase.execute(accessToken)
        ).rejects.toThrow(UnauthenticatedError);

    });


    it("should reject a revoked session", async () => {

        repository.findById.mockResolvedValue(
            createSession({
                revokedAt: new Date("2026-01-01T10:30:00Z")
            })
        );

        await expect(
            useCase.execute(accessToken)
        ).rejects.toThrow(UnauthenticatedError);

    });


    it("should propagate token verification failures", async () => {

        const error = new Error("Token service unavailable");

        tokenService.verifyAccessToken.mockRejectedValue(error);

        await expect(
            useCase.execute(accessToken)
        ).rejects.toBe(error);

        expect(repository.findById).not.toHaveBeenCalled();

    });


    it("should propagate session repository failures", async () => {

        const error = new Error("Database unavailable");

        repository.findById.mockRejectedValue(error);

        await expect(
            useCase.execute(accessToken)
        ).rejects.toBe(error);

    });

});