import { describe, it, expect, beforeEach } from "vitest";

import { ChangePasswordUseCase } from
    "../../../../application/auth/use-cases/change-password.use-case.js";

import { InvalidCredentialsError } from
    "../../../../application/auth/errors/invalid-credentials.error.js";

import { InvalidPasswordError } from
    "../../../../application/auth/errors/invalid-password.error.js";

import { AdminNotFoundError } from
    "../../../../application/admin/errors/admin-not-found.error.js";

import { createAdmin } from
    "../../../fixtures/admin.fixture.js";

import { createAuthRepositoryMock } from
    "../../../helpers/auth-repository.mock.js";

import { createPasswordHasherMock } from
    "../../../helpers/password-hasher.mock.js";

import { createSessionRepositoryMock } from
    "../../../helpers/session-repository.mock.js";


describe("ChangePasswordUseCase", () => {

    let repository: ReturnType<typeof createAuthRepositoryMock>;

    let passwordHasher: ReturnType<typeof createPasswordHasherMock>;

    let sessionRepository: ReturnType<typeof createSessionRepositoryMock>;

    let useCase: ChangePasswordUseCase;

    const adminId = "admin-001";

    const newPasswordHash = "new-password-hash";

    const input = {
        currentPassword: "CurrentPassword123",
        newPassword: "NewPassword456"
    };


    beforeEach(() => {

        repository = createAuthRepositoryMock();

        passwordHasher = createPasswordHasherMock();

        sessionRepository = createSessionRepositoryMock();

        useCase = new ChangePasswordUseCase(
            repository,
            passwordHasher,
            sessionRepository
        );

        repository.findById.mockResolvedValue(createAdmin());

        passwordHasher.compare.mockResolvedValue(true);

        passwordHasher.hash.mockResolvedValue(newPasswordHash);

        repository.updatePassword.mockResolvedValue(
            createAdmin({
                passwordHash: newPasswordHash
            })
        );

    });


    it("should verify the current password", async () => {

        await useCase.execute(adminId, input);

        expect(passwordHasher.compare)
            .toHaveBeenCalledWith(
                input.currentPassword,
                createAdmin().passwordHash
            );

    });


    it("should hash and persist the new password", async () => {

        await useCase.execute(adminId, input);

        expect(passwordHasher.hash)
            .toHaveBeenCalledWith(input.newPassword);

        expect(repository.updatePassword)
            .toHaveBeenCalledWith(adminId, newPasswordHash);

        expect(repository.updatePassword)
            .not.toHaveBeenCalledWith(adminId, input.newPassword);

    });


    it("should revoke all administrator sessions", async () => {

        await useCase.execute(adminId, input);

        expect(sessionRepository.revokeAll)
            .toHaveBeenCalledExactlyOnceWith(adminId);

    });


    it("should reject an unknown administrator", async () => {

        repository.findById.mockResolvedValue(null);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toThrow(AdminNotFoundError);

        expect(passwordHasher.compare).not.toHaveBeenCalled();

        expect(passwordHasher.hash).not.toHaveBeenCalled();

        expect(repository.updatePassword).not.toHaveBeenCalled();

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should reject an incorrect current password", async () => {

        passwordHasher.compare.mockResolvedValue(false);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toThrow(InvalidCredentialsError);

        expect(passwordHasher.hash).not.toHaveBeenCalled();

        expect(repository.updatePassword).not.toHaveBeenCalled();

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it.each([
        "1234567",
        "a".repeat(73),
        "😀".repeat(19)
    ])("should reject a new password outside policy limits", async password => {

        await expect(
            useCase.execute(adminId, {
                ...input,
                newPassword: password
            })
        ).rejects.toThrow(InvalidPasswordError);

        expect(passwordHasher.hash).not.toHaveBeenCalled();

        expect(repository.updatePassword).not.toHaveBeenCalled();

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should preserve new password whitespace", async () => {

        const newPassword = "  NewPassword456  ";

        await useCase.execute(adminId, {
            ...input,
            newPassword
        });

        expect(passwordHasher.hash)
            .toHaveBeenCalledWith(newPassword);

    });


    it("should reject an administrator missing during persistence", async () => {

        repository.updatePassword.mockResolvedValue(null);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toThrow(AdminNotFoundError);

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should execute credential changes in the correct order", async () => {

        const operations: string[] = [];

        passwordHasher.compare.mockImplementation(async () => {

            operations.push("verify");

            return true;

        });

        passwordHasher.hash.mockImplementation(async () => {

            operations.push("hash");

            return newPasswordHash;

        });

        repository.updatePassword.mockImplementation(async () => {

            operations.push("persist");

            return createAdmin({
                passwordHash: newPasswordHash
            });

        });

        sessionRepository.revokeAll.mockImplementation(async () => {

            operations.push("revoke");

        });

        await useCase.execute(adminId, input);

        expect(operations).toEqual([
            "verify",
            "hash",
            "persist",
            "revoke"
        ]);

    });


    it("should not persist a password when hashing fails", async () => {

        const error = new Error("Hashing failed");

        passwordHasher.hash.mockRejectedValue(error);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toBe(error);

        expect(repository.updatePassword).not.toHaveBeenCalled();

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should preserve sessions when persistence fails", async () => {

        const error = new Error("Password update failed");

        repository.updatePassword.mockRejectedValue(error);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toBe(error);

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should propagate session revocation failures", async () => {

        const error = new Error("Session revocation failed");

        sessionRepository.revokeAll.mockRejectedValue(error);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toBe(error);

        expect(repository.updatePassword).toHaveBeenCalledOnce();

    });

});