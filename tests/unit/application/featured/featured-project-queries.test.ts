import { describe, it, expect, beforeEach } from "vitest";

import { GetFeaturedProjectUseCase } from
    "../../../../application/featured/use-cases/get-featured-project.use-case.js";

import { GetFeaturedProjectsUseCase } from
    "../../../../application/featured/use-cases/get-featured-projects.use-case.js";

import { GetPublishedFeaturedProjectsUseCase } from
    "../../../../application/featured/use-cases/get-published-featured-projects.use-case.js";

import { FeaturedProjectNotFoundError } from
    "../../../../application/featured/errors/featured-project-not-found.error.js";

import { createFeaturedProject } from
    "../../../fixtures/featured-project.fixture.js";

import { createFeaturedProjectRepositoryMock } from
    "../../../helpers/featured-project-repository.mock.js";


describe("Featured project queries", () => {

    let repository: ReturnType<
        typeof createFeaturedProjectRepositoryMock
    >;


    beforeEach(() => {

        repository = createFeaturedProjectRepositoryMock();

    });


    describe("GetFeaturedProjectUseCase", () => {

        it("should return the requested project", async () => {

            const project = createFeaturedProject();

            repository.findById.mockResolvedValue(project);

            const useCase = new GetFeaturedProjectUseCase(
                repository
            );

            const result = await useCase.execute(project.id);

            expect(result).toBe(project);

            expect(repository.findById)
                .toHaveBeenCalledWith(project.id);

        });


        it("should reject an unknown project", async () => {

            repository.findById.mockResolvedValue(null);

            const useCase = new GetFeaturedProjectUseCase(
                repository
            );

            await expect(
                useCase.execute("unknown-id")
            ).rejects.toThrow(FeaturedProjectNotFoundError);

        });

    });


    describe("GetFeaturedProjectsUseCase", () => {

        it("should return all projects without filters", async () => {

            const projects = [
                createFeaturedProject(),
                createFeaturedProject({
                    id: "project-002"
                })
            ];

            repository.findAll.mockResolvedValue(projects);

            const useCase = new GetFeaturedProjectsUseCase(
                repository
            );

            expect(await useCase.execute()).toBe(projects);

            expect(repository.findAll)
                .toHaveBeenCalledWith(undefined);

        });


        it("should forward the supplied filters", async () => {

            repository.findAll.mockResolvedValue([]);

            const useCase = new GetFeaturedProjectsUseCase(
                repository
            );

            const filters = {
                status: "draft",
                serviceType: "internal_tool"
            } as const;

            await useCase.execute(filters);

            expect(repository.findAll)
                .toHaveBeenCalledWith(filters);

        });


        it("should return an empty collection", async () => {

            repository.findAll.mockResolvedValue([]);

            const useCase = new GetFeaturedProjectsUseCase(
                repository
            );

            expect(await useCase.execute()).toEqual([]);

        });

    });


    describe("GetPublishedFeaturedProjectsUseCase", () => {

        it("should always request published projects", async () => {

            const projects = [
                createFeaturedProject({
                    status: "published"
                })
            ];

            repository.findAll.mockResolvedValue(projects);

            const useCase =
                new GetPublishedFeaturedProjectsUseCase(
                    repository
                );

            expect(await useCase.execute()).toBe(projects);

            expect(repository.findAll).toHaveBeenCalledWith({
                status: "published"
            });

        });


        it("should filter published projects by service type", async () => {

            repository.findAll.mockResolvedValue([]);

            const useCase =
                new GetPublishedFeaturedProjectsUseCase(
                    repository
                );

            await useCase.execute("business_website");

            expect(repository.findAll).toHaveBeenCalledWith({

                status: "published",
                serviceType: "business_website"

            });

        });

    });

});