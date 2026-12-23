import { describe, it, expect, beforeEach } from "vitest";

import { UpdateAdminUseCase } from
    "../../../../application/admin/use-cases/update-admin.use-case.js";

import { AdminNotFoundError } from
    "../../../../application/admin/errors/admin-not-found.error.js";

import { InvalidAdminError } from
    "../../../../domain/admin/errors/invalid-admin.error.js";

import { createAdmin } from
    "../../../fixtures/admin.fixture.js";

import { createAdminRepositoryMock } from
    "../../../helpers/admin-repository.mock.js";


describe("UpdateAdminUseCase", () => {

    let repository: ReturnType<
        typeof createAdminRepositoryMock
    >;

    let useCase: UpdateAdminUseCase;


    beforeEach(() => {

        repository = createAdminRepositoryMock();

        useCase = new UpdateAdminUseCase(repository);

    });


    it("should update the administrator name", async () => {

        const admin = createAdmin({
            name: "Updated Administrator"
        });

        repository.update.mockResolvedValue(admin);

        const result = await useCase.execute(admin.id, {

            name: "Updated Administrator"

        });

        expect(repository.update)
            .toHaveBeenCalledWith(admin.id, {

                name: "Updated Administrator"

            });

        expect(result.name).toBe("Updated Administrator");

    });


    it("should normalize the updated name", async () => {

        const admin = createAdmin({
            name: "Updated Administrator"
        });

        repository.update.mockResolvedValue(admin);

        await useCase.execute(admin.id, {

            name: "  Updated Administrator  "

        });

        expect(repository.update)
            .toHaveBeenCalledWith(admin.id, {

                name: "Updated Administrator"

            });

    });


    it("should reject a blank name before persistence", async () => {

        await expect(

            useCase.execute("admin-001", {
                name: "   "
            })

        ).rejects.toThrow(InvalidAdminError);

        expect(repository.update)
            .not.toHaveBeenCalled();

    });


    it("should reject an unknown administrator", async () => {

        repository.update.mockResolvedValue(null);

        await expect(

            useCase.execute("unknown-id", {
                name: "Updated Administrator"
            })

        ).rejects.toThrow(AdminNotFoundError);

    });


    it("should return the persisted administrator details", async () => {

        const admin = createAdmin({

            name: "Updated Administrator",

            updatedAt: new Date("2026-01-02T10:00:00Z")

        });

        repository.update.mockResolvedValue(admin);

        const result = await useCase.execute(admin.id, {

            name: "Updated Administrator"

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


    it("should not expose the password hash", async () => {

        const admin = createAdmin();

        repository.update.mockResolvedValue(admin);

        const result = await useCase.execute(admin.id, {

            name: admin.name

        });

        expect(result).not.toHaveProperty("passwordHash");

        expect(result).not.toHaveProperty("password");

    });


    it("should only forward the administrator name", async () => {

        const admin = createAdmin();

        repository.update.mockResolvedValue(admin);

        const input = {

            name: "Updated Administrator",

            email: "other@example.com",

            passwordHash: "different-hash"

        };

        await useCase.execute(admin.id, input);

        expect(repository.update)
            .toHaveBeenCalledWith(admin.id, {

                name: "Updated Administrator"

            });

    });


    it("should propagate repository failures", async () => {

        const error = new Error("Database unavailable");

        repository.update.mockRejectedValue(error);

        await expect(

            useCase.execute("admin-001", {
                name: "Updated Administrator"
            })

        ).rejects.toBe(error);

    });

});