import { describe, it, expect, beforeEach } from "vitest";

import { GetAdminUseCase } from
    "../../../../application/admin/use-cases/get-admin.use-case.js";

import { AdminNotFoundError } from
    "../../../../application/admin/errors/admin-not-found.error.js";

import { createAdmin } from
    "../../../fixtures/admin.fixture.js";

import { createAdminRepositoryMock } from
    "../../../helpers/admin-repository.mock.js";


describe("GetAdminUseCase", () => {

    let repository: ReturnType<
        typeof createAdminRepositoryMock
    >;

    let useCase: GetAdminUseCase;


    beforeEach(() => {

        repository = createAdminRepositoryMock();

        useCase = new GetAdminUseCase(repository);

    });


    it("should retrieve the requested admin", async () => {

        const admin = createAdmin();

        repository.findById.mockResolvedValue(admin);

        const result = await useCase.execute(admin.id);

        expect(repository.findById)
            .toHaveBeenCalledWith(admin.id);

        expect(result).toEqual({

            id: admin.id,

            name: admin.name,

            email: admin.email.toString(),

            role: admin.role,

            createdAt: admin.createdAt,

            updatedAt: admin.updatedAt

        });

    });


    it("should not expose the admin password hash", async () => {

        const admin = createAdmin();

        repository.findById.mockResolvedValue(admin);

        const result = await useCase.execute(admin.id);

        expect(result).not.toHaveProperty("passwordHash");

        expect(result).not.toHaveProperty("password");

    });


    it("should reject an unknown admin", async () => {

        repository.findById.mockResolvedValue(null);

        await expect(

            useCase.execute("unknown-id")

        ).rejects.toThrow(AdminNotFoundError);

    });


    it("should propagate repository failures", async () => {

        const error = new Error("Database unavailable");

        repository.findById.mockRejectedValue(error);

        await expect(

            useCase.execute("admin-001")

        ).rejects.toBe(error);

    });

});