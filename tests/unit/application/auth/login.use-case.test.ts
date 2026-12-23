import { describe, it, expect, beforeEach } from "vitest";

import { LoginUseCase } from
    "../../../../application/auth/use-cases/login.use-case.js";

import { InvalidCredentialsError } from
    "../../../../application/auth/errors/invalid-credentials.error.js";

import { createAdmin } from
    "../../../fixtures/admin.fixture.js";

import { createAuthRepositoryMock } from
    "../../../helpers/auth-repository.mock.js";

import { createPasswordHasherMock } from
    "../../../helpers/password-hasher.mock.js";


describe("LoginUseCase", () => {

    let repository: ReturnType<typeof createAuthRepositoryMock>;

    let passwordHasher: ReturnType<typeof createPasswordHasherMock>;

    let useCase: LoginUseCase;

    const input = {
        email: "admin@example.com",
        password: "ValidPassword123"
    };


    beforeEach(() => {

        repository = createAuthRepositoryMock();

        passwordHasher = createPasswordHasherMock();

        useCase = new LoginUseCase(
            repository,
            passwordHasher
        );

    });


    it("should authenticate valid credentials", async () => {

        const admin = createAdmin();

        repository.findByEmail.mockResolvedValue(admin);

        passwordHasher.compare.mockResolvedValue(true);

        const result = await useCase.execute(input);

        expect(result).toBe(admin);

        expect(repository.findByEmail)
            .toHaveBeenCalledWith(admin.email);

        expect(passwordHasher.compare)
            .toHaveBeenCalledWith(
                input.password,
                admin.passwordHash
            );

    });


    it("should normalize the supplied email", async () => {

        repository.findByEmail.mockResolvedValue(createAdmin());

        passwordHasher.compare.mockResolvedValue(true);

        await useCase.execute({
            ...input,
            email: "  ADMIN@EXAMPLE.COM  "
        });

        const [email] = repository.findByEmail.mock.calls[0]!;

        expect(email.toString()).toBe("admin@example.com");

    });


    it("should reject an invalid email", async () => {

        await expect(
            useCase.execute({
                ...input,
                email: "invalid-email"
            })
        ).rejects.toThrow("Invalid email address");

        expect(repository.findByEmail).not.toHaveBeenCalled();

        expect(passwordHasher.compare).not.toHaveBeenCalled();

    });


    it("should reject an unknown administrator", async () => {

        repository.findByEmail.mockResolvedValue(null);

        await expect(
            useCase.execute(input)
        ).rejects.toThrow(InvalidCredentialsError);

        expect(passwordHasher.compare).not.toHaveBeenCalled();

    });


    it("should reject an incorrect password", async () => {

        repository.findByEmail.mockResolvedValue(createAdmin());

        passwordHasher.compare.mockResolvedValue(false);

        await expect(
            useCase.execute(input)
        ).rejects.toThrow(InvalidCredentialsError);

    });


    it("should preserve password whitespace", async () => {

        const admin = createAdmin();

        const password = "  ValidPassword123  ";

        repository.findByEmail.mockResolvedValue(admin);

        passwordHasher.compare.mockResolvedValue(true);

        await useCase.execute({
            ...input,
            password
        });

        expect(passwordHasher.compare)
            .toHaveBeenCalledWith(password, admin.passwordHash);

    });


    it("should propagate repository failures", async () => {

        const error = new Error("Database unavailable");

        repository.findByEmail.mockRejectedValue(error);

        await expect(
            useCase.execute(input)
        ).rejects.toBe(error);

        expect(passwordHasher.compare).not.toHaveBeenCalled();

    });


    it("should propagate password comparison failures", async () => {

        const error = new Error("Password comparison failed");

        repository.findByEmail.mockResolvedValue(createAdmin());

        passwordHasher.compare.mockRejectedValue(error);

        await expect(
            useCase.execute(input)
        ).rejects.toBe(error);

    });

});