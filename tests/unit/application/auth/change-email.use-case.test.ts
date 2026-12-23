import { describe, it, expect, beforeEach } from "vitest";

import { ChangeEmailUseCase } from
    "../../../../application/auth/use-cases/change-email.use-case.js";

import { InvalidCredentialsError } from
    "../../../../application/auth/errors/invalid-credentials.error.js";

import { AdminNotFoundError } from
    "../../../../application/admin/errors/admin-not-found.error.js";

import { Email } from
    "../../../../domain/admin/value-objects/email.js";

import { createAdmin } from
    "../../../fixtures/admin.fixture.js";

import { createAuthRepositoryMock } from
    "../../../helpers/auth-repository.mock.js";

import { createPasswordHasherMock } from
    "../../../helpers/password-hasher.mock.js";

import { createSessionRepositoryMock } from
    "../../../helpers/session-repository.mock.js";


describe("ChangeEmailUseCase", () => {

    let repository: ReturnType<typeof createAuthRepositoryMock>;

    let passwordHasher: ReturnType<typeof createPasswordHasherMock>;

    let sessionRepository: ReturnType<typeof createSessionRepositoryMock>;

    let useCase: ChangeEmailUseCase;

    const adminId = "admin-001";

    const input = {
        email: "new@example.com",
        currentPassword: "ValidPassword123"
    };


    beforeEach(() => {

        repository = createAuthRepositoryMock();

        passwordHasher = createPasswordHasherMock();

        sessionRepository = createSessionRepositoryMock();

        useCase = new ChangeEmailUseCase(
            repository,
            passwordHasher,
            sessionRepository
        );

        repository.findById.mockResolvedValue(createAdmin());

        passwordHasher.compare.mockResolvedValue(true);

        repository.updateEmail.mockResolvedValue(
            createAdmin({
                email: Email.create(input.email)
            })
        );

    });


    it("should update the administrator email", async () => {

        await useCase.execute(adminId, input);

        expect(repository.findById)
            .toHaveBeenCalledWith(adminId);

        expect(passwordHasher.compare)
            .toHaveBeenCalledWith(
                input.currentPassword,
                createAdmin().passwordHash
            );

        expect(repository.updateEmail)
            .toHaveBeenCalledWith(
                adminId,
                Email.create(input.email)
            );

    });


    it("should normalize the new email address", async () => {

        await useCase.execute(adminId, {
            ...input,
            email: "  NEW@EXAMPLE.COM  "
        });

        const [, email] = repository.updateEmail.mock.calls[0]!;

        expect(email.toString()).toBe("new@example.com");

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

        expect(repository.updateEmail).not.toHaveBeenCalled();

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should reject an incorrect current password", async () => {

        passwordHasher.compare.mockResolvedValue(false);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toThrow(InvalidCredentialsError);

        expect(repository.updateEmail).not.toHaveBeenCalled();

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should reject an invalid new email", async () => {

        await expect(
            useCase.execute(adminId, {
                ...input,
                email: "invalid-email"
            })
        ).rejects.toThrow("Invalid email address");

        expect(repository.updateEmail).not.toHaveBeenCalled();

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should reject an administrator missing during persistence", async () => {

        repository.updateEmail.mockResolvedValue(null);

        await expect(
            useCase.execute(adminId, input)
        ).rejects.toThrow(AdminNotFoundError);

        expect(sessionRepository.revokeAll).not.toHaveBeenCalled();

    });


    it("should complete persistence before revoking sessions", async () => {

        let persisted = false;

        repository.updateEmail.mockImplementation(async () => {

            await Promise.resolve();

            persisted = true;

            return createAdmin({
                email: Email.create(input.email)
            });

        });

        sessionRepository.revokeAll.mockImplementation(async () => {

            expect(persisted).toBe(true);

        });

        await useCase.execute(adminId, input);

        expect(sessionRepository.revokeAll).toHaveBeenCalledOnce();

    });


    it("should preserve sessions when persistence fails", async () => {

        const error = new Error("Email update failed");

        repository.updateEmail.mockRejectedValue(error);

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

        expect(repository.updateEmail).toHaveBeenCalledOnce();

    });

});