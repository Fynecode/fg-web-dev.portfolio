import { describe, it, expect, beforeEach } from "vitest";

import { PublishFeaturedProjectUseCase } from
    "../../../../application/featured/use-cases/publish-featured-project.use-case.js";

import { UnpublishFeaturedProjectUseCase } from
    "../../../../application/featured/use-cases/unpublish-featured-project.use-case.js";

import { FeaturedProjectNotFoundError } from
    "../../../../application/featured/errors/featured-project-not-found.error.js";

import { createFeaturedProject } from
    "../../../fixtures/featured-project.fixture.js";

import { createFeaturedProjectRepositoryMock } from
    "../../../helpers/featured-project-repository.mock.js";


describe.each([

    {
        name: "PublishFeaturedProjectUseCase",
        UseCase: PublishFeaturedProjectUseCase,
        initialStatus: "draft",
        expectedStatus: "published"
    },

    {
        name: "UnpublishFeaturedProjectUseCase",
        UseCase: UnpublishFeaturedProjectUseCase,
        initialStatus: "published",
        expectedStatus: "draft"
    }

] as const)("$name", ({
    UseCase,
    initialStatus,
    expectedStatus
}) => {

    let repository: ReturnType<
        typeof createFeaturedProjectRepositoryMock
    >;


    beforeEach(() => {

        repository = createFeaturedProjectRepositoryMock();

    });


    it("should change and persist the publication status", async () => {

        const project = createFeaturedProject({
            status: initialStatus
        });

        repository.findById.mockResolvedValue(project);

        repository.update.mockImplementation(
            async project => project
        );

        const useCase = new UseCase(repository);

        const result = await useCase.execute(project.id);

        expect(result.status).toBe(expectedStatus);

        expect(repository.findById)
            .toHaveBeenCalledWith(project.id);

        expect(repository.update)
            .toHaveBeenCalledWith(project);

    });


    it("should return the persisted project", async () => {

        const project = createFeaturedProject({
            status: initialStatus
        });

        const persisted = createFeaturedProject({
            status: expectedStatus
        });

        repository.findById.mockResolvedValue(project);

        repository.update.mockResolvedValue(persisted);

        const useCase = new UseCase(repository);

        expect(
            await useCase.execute(project.id)
        ).toBe(persisted);

    });


    it("should reject a missing project", async () => {

        repository.findById.mockResolvedValue(null);

        const useCase = new UseCase(repository);

        await expect(
            useCase.execute("unknown-id")
        ).rejects.toThrow(FeaturedProjectNotFoundError);

        expect(repository.update).not.toHaveBeenCalled();

    });


    it("should reject a project missing during persistence", async () => {

        const project = createFeaturedProject({
            status: initialStatus
        });

        repository.findById.mockResolvedValue(project);

        repository.update.mockResolvedValue(null);

        const useCase = new UseCase(repository);

        await expect(
            useCase.execute(project.id)
        ).rejects.toThrow(FeaturedProjectNotFoundError);

    });

});