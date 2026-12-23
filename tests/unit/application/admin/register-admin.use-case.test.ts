import { describe, it, expect, beforeEach } from "vitest";

import { RegisterAdminUseCase } from
    "../../../../application/admin/use-cases/register-admin.use-case.js";

import { InvalidAdminError } from
    "../../../../domain/admin/errors/invalid-admin.error.js";

import { InvalidPasswordError } from
    "../../../../application/auth/errors/invalid-password.error.js";

import { createAdmin } from
    "../../../fixtures/admin.fixture.js";

import { createAdminRepositoryMock } from
    "../../../helpers/admin-repository.mock.js";

import { createPasswordHasherMock } from
    "../../../helpers/password-hasher.mock.js";


describe("RegisterAdminUseCase", () => {

    let repository: ReturnType<
        typeof createAdminRepositoryMock
    >;

    let passwordHasher: ReturnType<
        typeof createPasswordHasherMock
    >;

    let useCase: RegisterAdminUseCase;


    const validInput = {

        name: "Test Administrator",

        email: "admin@example.com",

        password: "ValidPassword123"

    };


    beforeEach(() => {

        repository = createAdminRepositoryMock();

        passwordHasher = createPasswordHasherMock();

        useCase = new RegisterAdminUseCase(
            repository,
            passwordHasher
        );

    });


    it("should register a valid administrator", async () => {

        const admin = createAdmin();

        passwordHasher.hash.mockResolvedValue(
            admin.passwordHash
        );

        repository.create.mockResolvedValue(admin);

        const result = await useCase.execute(validInput);

        expect(passwordHasher.hash)
            .toHaveBeenCalledWith(validInput.password);

        expect(repository.create)
            .toHaveBeenCalledWith({

                name: validInput.name,

                email: admin.email,

                passwordHash: admin.passwordHash,

                role: "admin"

            });

        expect(result).toEqual({

            id: admin.id,

            name: admin.name,

            email: admin.email.toString(),

            role: admin.role,

            createdAt: admin.createdAt,

            updatedAt: admin.updatedAt

        });

    });


    it("should normalize the name and email", async () => {

        const admin = createAdmin();

        passwordHasher.hash.mockResolvedValue(
            admin.passwordHash
        );

        repository.create.mockResolvedValue(admin);

        await useCase.execute({

            ...validInput,

            name: "  Test Administrator  ",

            email: "  ADMIN@EXAMPLE.COM  "

        });

        const [data] = repository.create.mock.calls[0]!;

        expect(data.name).toBe("Test Administrator");

        expect(data.email.toString())
            .toBe("admin@example.com");

    });


    it("should persist the password hash instead of the raw password", async () => {

        const admin = createAdmin();

        passwordHasher.hash.mockResolvedValue(
            admin.passwordHash
        );

        repository.create.mockResolvedValue(admin);

        await useCase.execute(validInput);

        const [data] = repository.create.mock.calls[0]!;

        expect(data.passwordHash)
            .toBe(admin.passwordHash);

        expect(data.passwordHash)
            .not.toBe(validInput.password);

        expect(data).not.toHaveProperty("password");

    });


    it("should not expose credentials in its output", async () => {

        const admin = createAdmin();

        passwordHasher.hash.mockResolvedValue(
            admin.passwordHash
        );

        repository.create.mockResolvedValue(admin);

        const result = await useCase.execute(validInput);

        expect(result).not.toHaveProperty("password");

        expect(result).not.toHaveProperty("passwordHash");

    });


    it("should reject a blank name before hashing", async () => {

        await expect(

            useCase.execute({
                ...validInput,
                name: "   "
            })

        ).rejects.toThrow(InvalidAdminError);

        expect(passwordHasher.hash)
            .not.toHaveBeenCalled();

        expect(repository.create)
            .not.toHaveBeenCalled();

    });


    it("should reject an invalid email before hashing", async () => {

        await expect(

            useCase.execute({
                ...validInput,
                email: "invalid-email"
            })

        ).rejects.toThrow("Invalid email address");

        expect(passwordHasher.hash)
            .not.toHaveBeenCalled();

        expect(repository.create)
            .not.toHaveBeenCalled();

    });


    it("should reject a password shorter than eight characters", async () => {

        await expect(

            useCase.execute({
                ...validInput,
                password: "1234567"
            })

        ).rejects.toThrow(InvalidPasswordError);

        expect(passwordHasher.hash)
            .not.toHaveBeenCalled();

        expect(repository.create)
            .not.toHaveBeenCalled();

    });


    it("should reject a password exceeding 72 bytes", async () => {

        await expect(

            useCase.execute({
                ...validInput,
                password: "a".repeat(73)
            })

        ).rejects.toThrow(InvalidPasswordError);

        expect(passwordHasher.hash)
            .not.toHaveBeenCalled();

        expect(repository.create)
            .not.toHaveBeenCalled();

    });


    it("should preserve password whitespace", async () => {

        const admin = createAdmin();

        const password = "  ValidPassword123  ";

        passwordHasher.hash.mockResolvedValue(
            admin.passwordHash
        );

        repository.create.mockResolvedValue(admin);

        await useCase.execute({
            ...validInput,
            password
        });

        expect(passwordHasher.hash)
            .toHaveBeenCalledWith(password);

    });


    it("should complete hashing before persistence", async () => {

        const admin = createAdmin();

        let hashingCompleted = false;

        passwordHasher.hash.mockImplementation(async () => {

            await Promise.resolve();

            hashingCompleted = true;

            return admin.passwordHash;

        });

        repository.create.mockImplementation(async () => {

            expect(hashingCompleted).toBe(true);

            return admin;

        });

        await useCase.execute(validInput);

        expect(repository.create).toHaveBeenCalledOnce();

    });


    it("should not persist an admin when hashing fails", async () => {

        const error = new Error("Password hashing failed");

        passwordHasher.hash.mockRejectedValue(error);

        await expect(

            useCase.execute(validInput)

        ).rejects.toBe(error);

        expect(repository.create)
            .not.toHaveBeenCalled();

    });


    it("should propagate repository failures", async () => {

        const error = new Error("Database unavailable");

        passwordHasher.hash.mockResolvedValue(
            "test-password-hash"
        );

        repository.create.mockRejectedValue(error);

        await expect(

            useCase.execute(validInput)

        ).rejects.toBe(error);

    });

});