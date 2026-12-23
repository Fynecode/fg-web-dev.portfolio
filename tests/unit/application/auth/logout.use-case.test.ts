import { describe, it, expect, beforeEach } from "vitest";

import { LogoutUseCase } from
    "../../../../application/auth/use-cases/logout.use-case.js";

import { createSession } from
    "../../../fixtures/session.fixture.js";

import { createSessionRepositoryMock } from
    "../../../helpers/session-repository.mock.js";

import { createRefreshTokenServiceMock } from
    "../../../helpers/refresh-token-service.mock.js";


describe("LogoutUseCase", () => {

    let repository: ReturnType<typeof createSessionRepositoryMock>;

    let refreshTokenService: ReturnType<
        typeof createRefreshTokenServiceMock
    >;

    let useCase: LogoutUseCase;

    const refreshToken = "test-refresh-token";

    const tokenHash = "refresh-token-hash-001";


    beforeEach(() => {

        repository = createSessionRepositoryMock();

        refreshTokenService = createRefreshTokenServiceMock();

        useCase = new LogoutUseCase(
            repository,
            refreshTokenService
        );

        refreshTokenService.hash.mockResolvedValue(tokenHash);

    });


    it("should hash the refresh token before looking up its session", async () => {

        repository.findByTokenHash.mockResolvedValue(createSession());

        await useCase.execute(refreshToken);

        expect(refreshTokenService.hash)
            .toHaveBeenCalledWith(refreshToken);

        expect(repository.findByTokenHash)
            .toHaveBeenCalledWith(tokenHash);

        expect(repository.findByTokenHash)
            .not.toHaveBeenCalledWith(refreshToken);

    });


    it("should revoke the corresponding session", async () => {

        const session = createSession();

        repository.findByTokenHash.mockResolvedValue(session);

        await useCase.execute(refreshToken);

        expect(repository.revoke)
            .toHaveBeenCalledExactlyOnceWith(session.id);

        expect(repository.revokeAll).not.toHaveBeenCalled();

    });


    it("should succeed when the session does not exist", async () => {

        repository.findByTokenHash.mockResolvedValue(null);

        await expect(
            useCase.execute(refreshToken)
        ).resolves.toBeUndefined();

        expect(repository.revoke).not.toHaveBeenCalled();

    });


    it("should succeed when the session is already revoked", async () => {

        repository.findByTokenHash.mockResolvedValue(
            createSession({
                revokedAt: new Date("2026-01-01T11:00:00Z")
            })
        );

        await expect(
            useCase.execute(refreshToken)
        ).resolves.toBeUndefined();

        expect(repository.revoke).not.toHaveBeenCalled();

    });


    it("should support repeated logout requests", async () => {

        repository.findByTokenHash
            .mockResolvedValueOnce(createSession())
            .mockResolvedValueOnce(
                createSession({
                    revokedAt: new Date("2026-01-01T11:00:00Z")
                })
            );

        await useCase.execute(refreshToken);

        await useCase.execute(refreshToken);

        expect(repository.revoke).toHaveBeenCalledOnce();

    });


    it("should propagate refresh token hashing failures", async () => {

        const error = new Error("Token hashing failed");

        refreshTokenService.hash.mockRejectedValue(error);

        await expect(
            useCase.execute(refreshToken)
        ).rejects.toBe(error);

        expect(repository.findByTokenHash).not.toHaveBeenCalled();

        expect(repository.revoke).not.toHaveBeenCalled();

    });


    it("should propagate session lookup failures", async () => {

        const error = new Error("Database unavailable");

        repository.findByTokenHash.mockRejectedValue(error);

        await expect(
            useCase.execute(refreshToken)
        ).rejects.toBe(error);

        expect(repository.revoke).not.toHaveBeenCalled();

    });


    it("should propagate session revocation failures", async () => {

        const error = new Error("Session revocation failed");

        repository.findByTokenHash.mockResolvedValue(createSession());

        repository.revoke.mockRejectedValue(error);

        await expect(
            useCase.execute(refreshToken)
        ).rejects.toBe(error);

    });

});