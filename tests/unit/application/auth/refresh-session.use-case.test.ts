import {
    describe, it, expect,
    beforeEach, afterEach, vi
} from "vitest";

import { RefreshSessionUseCase } from
    "../../../../application/auth/use-cases/refresh-session.use-case.js";

import { UnauthenticatedError } from
    "../../../../application/auth/errors/unauthenticated.error.js";

import {
    createSession,
    createRefreshTokenRecord
} from "../../../fixtures/session.fixture.js";

import { createSessionRepositoryMock } from
    "../../../helpers/session-repository.mock.js";

import { createTokenServiceMock } from
    "../../../helpers/token-service.mock.js";

import { createRefreshTokenServiceMock } from
    "../../../helpers/refresh-token-service.mock.js";


describe("RefreshSessionUseCase", () => {

    let repository: ReturnType<typeof createSessionRepositoryMock>;

    let tokenService: ReturnType<typeof createTokenServiceMock>;

    let refreshTokenService: ReturnType<
        typeof createRefreshTokenServiceMock
    >;

    let useCase: RefreshSessionUseCase;

    const refreshToken = "raw-refresh-token";

    const tokenHash = "refresh-token-hash-001";

    const newTokenHash = "refresh-token-hash-002";


    beforeEach(() => {

        vi.useFakeTimers();

        vi.setSystemTime(
            new Date("2026-01-01T11:00:00Z")
        );

        repository = createSessionRepositoryMock();

        tokenService = createTokenServiceMock();

        refreshTokenService = createRefreshTokenServiceMock();

        useCase = new RefreshSessionUseCase(
            repository,
            tokenService,
            refreshTokenService
        );

        refreshTokenService.hash
            .mockResolvedValue(tokenHash);

        refreshTokenService.generate
            .mockReturnValue("new-refresh-token");

        tokenService.generateAccessToken
            .mockResolvedValue("new-access-token");

        repository.findByTokenHash
            .mockResolvedValue(createSession());

    });


    afterEach(() => {

        vi.useRealTimers();

    });


    describe("Access token renewal", () => {

        it("should hash the supplied refresh token", async () => {

            await useCase.execute(refreshToken);

            expect(refreshTokenService.hash)
                .toHaveBeenCalledWith(refreshToken);

            expect(repository.findByTokenHash)
                .toHaveBeenCalledWith(tokenHash);

        });


        it("should renew the access token without rotating early", async () => {

            const result = await useCase.execute(refreshToken);

            expect(result).toEqual({

                accessToken: "new-access-token",

                rotatedRefreshToken: null

            });

            expect(repository.rotateRefreshToken)
                .not.toHaveBeenCalled();

            expect(refreshTokenService.generate)
                .not.toHaveBeenCalled();

        });


        it("should generate an access token for the correct session", async () => {

            await useCase.execute(refreshToken);

            expect(tokenService.generateAccessToken)
                .toHaveBeenCalledWith({

                    adminId: "admin-001",

                    sessionId: "session-001"

                });

        });

    });


    describe("Session validation", () => {

        it("should reject an unknown refresh token", async () => {

            repository.findByTokenHash.mockResolvedValue(null);

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should reject an expired session", async () => {

            vi.setSystemTime(
                new Date("2026-01-01T14:00:00Z")
            );

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should reject a revoked session", async () => {

            repository.findByTokenHash.mockResolvedValue(
                createSession({
                    revokedAt: new Date("2026-01-01T10:30:00Z")
                })
            );

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should reject a token not belonging to the returned session", async () => {

            repository.findByTokenHash.mockResolvedValue(
                createSession({
                    tokens: [
                        createRefreshTokenRecord({
                            hash: "different-token-hash"
                        })
                    ]
                })
            );

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should reject an expired refresh token", async () => {

            vi.setSystemTime(
                new Date("2026-01-01T12:06:00Z")
            );

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(repository.rotateRefreshToken)
                .not.toHaveBeenCalled();

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should reject a refresh token at its exact expiration time", async () => {

            vi.setSystemTime(
                new Date("2026-01-01T12:05:00Z")
            );

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(repository.rotateRefreshToken)
                .not.toHaveBeenCalled();

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });

    });


    describe("Refresh token rotation", () => {

        beforeEach(() => {

            vi.setSystemTime(
                new Date("2026-01-01T12:00:00Z")
            );

            refreshTokenService.hash
                .mockResolvedValueOnce(tokenHash)
                .mockResolvedValueOnce(newTokenHash);

            repository.rotateRefreshToken.mockResolvedValue({
                status: "rotated",
                session: createSession()
            });

        });


        it("should rotate at the exact rotation threshold", async () => {

            const result = await useCase.execute(refreshToken);

            expect(refreshTokenService.generate)
                .toHaveBeenCalledOnce();

            expect(refreshTokenService.hash)
                .toHaveBeenCalledWith("new-refresh-token");

            expect(repository.rotateRefreshToken)
                .toHaveBeenCalledOnce();

            expect(result.rotatedRefreshToken).toEqual({

                token: "new-refresh-token",

                expiresAt: new Date("2026-01-01T14:00:00Z")

            });

        });


        it("should permit rotation during the grace window", async () => {

            vi.setSystemTime(
                new Date("2026-01-01T12:04:59Z")
            );

            const result = await useCase.execute(refreshToken);

            expect(result.rotatedRefreshToken)
                .not.toBeNull();

            expect(repository.rotateRefreshToken)
                .toHaveBeenCalledOnce();

        });


        it("should persist the new token hash and correct timestamps", async () => {

            await useCase.execute(refreshToken);

            expect(repository.rotateRefreshToken)
                .toHaveBeenCalledWith(tokenHash, {

                    hash: newTokenHash,

                    createdAt: new Date("2026-01-01T12:00:00Z"),

                    rotateAt: new Date("2026-01-01T14:00:00Z"),

                    expiresAt: new Date("2026-01-01T14:00:00Z"),

                    usedAt: null

                });

        });


        it("should complete rotation before issuing an access token", async () => {

            let rotated = false;

            repository.rotateRefreshToken
                .mockImplementation(async () => {

                    await Promise.resolve();

                    rotated = true;

                    return {
                        status: "rotated",
                        session: createSession()
                    };

                });

            tokenService.generateAccessToken
                .mockImplementation(async () => {

                    expect(rotated).toBe(true);

                    return "new-access-token";

                });

            await useCase.execute(refreshToken);

            expect(tokenService.generateAccessToken)
                .toHaveBeenCalledOnce();

        });


        it("should reject an invalid rotation result", async () => {

            repository.rotateRefreshToken.mockResolvedValue({
                status: "invalid"
            });

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should reject reuse detected during rotation", async () => {

            repository.rotateRefreshToken.mockResolvedValue({

                status: "reuse_detected",

                sessionId: "session-001",

                adminId: "admin-001",

                deviceRecordId: "device-001"

            });

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should propagate rotation persistence failures", async () => {

            const error = new Error("Rotation failed");

            repository.rotateRefreshToken.mockRejectedValue(error);

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toBe(error);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should not rotate when the new token cannot be hashed", async () => {

            const error = new Error("Hashing failed");

            refreshTokenService.hash.mockReset();

            refreshTokenService.hash
                .mockResolvedValueOnce(tokenHash)
                .mockRejectedValueOnce(error);

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toBe(error);

            expect(repository.rotateRefreshToken)
                .not.toHaveBeenCalled();

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });

    });


    describe("Final refresh token", () => {

        it("should renew access without exceeding the token limit", async () => {

            vi.setSystemTime(
                new Date("2026-01-01T13:00:00Z")
            );

            const session = createSession({

                tokens: [

                    createRefreshTokenRecord({
                        usedAt: new Date("2026-01-01T12:00:00Z")
                    }),

                    createRefreshTokenRecord({

                        hash: newTokenHash,

                        createdAt: new Date("2026-01-01T12:00:00Z"),

                        rotateAt: new Date("2026-01-01T14:00:00Z"),

                        expiresAt: new Date("2026-01-01T14:00:00Z")

                    })

                ]

            });

            repository.findByTokenHash.mockResolvedValue(session);

            refreshTokenService.hash.mockResolvedValue(newTokenHash);

            const result = await useCase.execute("new-refresh-token");

            expect(result).toEqual({

                accessToken: "new-access-token",

                rotatedRefreshToken: null

            });

            expect(repository.rotateRefreshToken)
                .not.toHaveBeenCalled();

            expect(refreshTokenService.generate)
                .not.toHaveBeenCalled();

        });

    });


    describe("Refresh token reuse detection", () => {

        it("should revoke a session when a consumed token is reused", async () => {

            vi.setSystemTime(
                new Date("2026-01-01T12:01:00Z")
            );

            repository.findByTokenHash.mockResolvedValue(
                createSession({
                    tokens: [
                        createRefreshTokenRecord({
                            usedAt: new Date("2026-01-01T12:00:00Z")
                        })
                    ]
                })
            );

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(repository.revoke)
                .toHaveBeenCalledExactlyOnceWith("session-001");

            expect(repository.rotateRefreshToken)
                .not.toHaveBeenCalled();

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should detect consumed token reuse even after token expiration", async () => {

            vi.setSystemTime(
                new Date("2026-01-01T13:00:00Z")
            );

            repository.findByTokenHash.mockResolvedValue(
                createSession({
                    tokens: [
                        createRefreshTokenRecord({
                            usedAt: new Date("2026-01-01T12:00:00Z")
                        })
                    ]
                })
            );

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toThrow(UnauthenticatedError);

            expect(repository.revoke)
                .toHaveBeenCalledWith("session-001");

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should not issue an access token when reuse revocation fails", async () => {

            const error = new Error("Revocation failed");

            repository.findByTokenHash.mockResolvedValue(
                createSession({
                    tokens: [
                        createRefreshTokenRecord({
                            usedAt: new Date("2026-01-01T10:30:00Z")
                        })
                    ]
                })
            );

            repository.revoke.mockRejectedValue(error);

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toBe(error);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });

    });


    describe("Dependency failures", () => {

        it("should propagate token hashing failures", async () => {

            const error = new Error("Hashing failed");

            refreshTokenService.hash.mockRejectedValue(error);

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toBe(error);

            expect(repository.findByTokenHash)
                .not.toHaveBeenCalled();

        });


        it("should propagate session lookup failures", async () => {

            const error = new Error("Database unavailable");

            repository.findByTokenHash.mockRejectedValue(error);

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toBe(error);

            expect(tokenService.generateAccessToken)
                .not.toHaveBeenCalled();

        });


        it("should propagate access token generation failures", async () => {

            const error = new Error("Token generation failed");

            tokenService.generateAccessToken.mockRejectedValue(error);

            await expect(
                useCase.execute(refreshToken)
            ).rejects.toBe(error);

        });

    });

});