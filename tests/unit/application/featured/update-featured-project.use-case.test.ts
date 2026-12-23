import { describe, it, expect, beforeEach } from "vitest";

import { UpdateFeaturedProjectUseCase } from
    "../../../../application/featured/use-cases/update-featured-project.use-case.js";

import { FeaturedProjectNotFoundError } from
    "../../../../application/featured/errors/featured-project-not-found.error.js";

import { InvalidFeaturedProjectError } from
    "../../../../domain/featured/errors/invalid-featured-project.error.js";

import { createFeaturedProject } from
    "../../../fixtures/featured-project.fixture.js";

import { createFeaturedProjectRepositoryMock } from
    "../../../helpers/featured-project-repository.mock.js";


describe("UpdateFeaturedProjectUseCase", () => {

    let repository: ReturnType<
        typeof createFeaturedProjectRepositoryMock
    >;

    let useCase: UpdateFeaturedProjectUseCase;


    beforeEach(() => {

        repository = createFeaturedProjectRepositoryMock();

        useCase = new UpdateFeaturedProjectUseCase(
            repository
        );

    });


    it("should update and persist project details", async () => {

        const project = createFeaturedProject();

        repository.findById.mockResolvedValue(project);

        repository.update.mockImplementation(
            async project => project
        );

        const result = await useCase.execute(project.id, {

            title: "Updated Project",
            description: "Updated description"

        });

        expect(result.title).toBe("Updated Project");

        expect(result.description).toBe(
            "Updated description"
        );

        expect(repository.findById)
            .toHaveBeenCalledWith(project.id);

        expect(repository.update)
            .toHaveBeenCalledWith(project);

    });


    it("should return the persisted project", async () => {

        const project = createFeaturedProject();

        const persisted = createFeaturedProject({

            title: "Updated Project",

            updatedAt: new Date("2026-01-02T10:00:00Z")

        });

        repository.findById.mockResolvedValue(project);

        repository.update.mockResolvedValue(persisted);

        const result = await useCase.execute(project.id, {
            title: "Updated Project"
        });

        expect(result).toBe(persisted);

    });


    it("should reject a project that does not exist", async () => {

        repository.findById.mockResolvedValue(null);

        await expect(

            useCase.execute("unknown-id", {
                title: "Updated Project"
            })

        ).rejects.toThrow(FeaturedProjectNotFoundError);

        expect(repository.update).not.toHaveBeenCalled();

    });


    it("should reject invalid changes before persistence", async () => {

        const project = createFeaturedProject();

        repository.findById.mockResolvedValue(project);

        await expect(

            useCase.execute(project.id, {
                title: ""
            })

        ).rejects.toThrow(InvalidFeaturedProjectError);

        expect(repository.update).not.toHaveBeenCalled();

    });


    it("should reject a project missing during persistence", async () => {

        const project = createFeaturedProject();

        repository.findById.mockResolvedValue(project);

        repository.update.mockResolvedValue(null);

        await expect(

            useCase.execute(project.id, {
                title: "Updated Project"
            })

        ).rejects.toThrow(FeaturedProjectNotFoundError);

    });


    it("should propagate persistence errors", async () => {

        const project = createFeaturedProject();

        const error = new Error("Database unavailable");

        repository.findById.mockResolvedValue(project);

        repository.update.mockRejectedValue(error);

        await expect(

            useCase.execute(project.id, {
                title: "Updated Project"
            })

        ).rejects.toBe(error);

    });

});