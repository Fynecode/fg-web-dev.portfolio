import { describe, it, expect, beforeEach } from "vitest";

import { CreateFeaturedProjectUseCase } from
    "../../../../application/featured/use-cases/create-featured-project.use-case.js";

import { InvalidFeaturedProjectError } from
    "../../../../domain/featured/errors/invalid-featured-project.error.js";

import { createFeaturedProject } from
    "../../../fixtures/featured-project.fixture.js";

import { createFeaturedProjectRepositoryMock } from
    "../../../helpers/featured-project-repository.mock.js";


describe("CreateFeaturedProjectUseCase", () => {

    let repository: ReturnType<
        typeof createFeaturedProjectRepositoryMock
    >;

    let useCase: CreateFeaturedProjectUseCase;


    beforeEach(() => {

        repository = createFeaturedProjectRepositoryMock();

        useCase = new CreateFeaturedProjectUseCase(
            repository
        );

    });


    it("should create a featured project as a draft", async () => {

        const project = createFeaturedProject();

        repository.create.mockResolvedValue(project);

        const result = await useCase.execute({

            title: project.title,
            description: project.description,
            link: project.link,
            serviceType: project.serviceType

        });

        expect(result).toBe(project);

        expect(repository.create).toHaveBeenCalledOnce();

        expect(repository.create).toHaveBeenCalledWith({

            title: project.title,
            description: project.description,
            link: project.link,
            serviceType: project.serviceType,
            status: "draft",
            media: expect.anything()

        });

        const [data] = repository.create.mock.calls[0]!;

        expect(data.media.isEmpty()).toBe(true);

    });


    it("should normalize omitted optional properties", async () => {

        repository.create.mockResolvedValue(
            createFeaturedProject()
        );

        await useCase.execute({

            title: "  Test Project  ",
            serviceType: "internal_tool"

        });

        expect(repository.create).toHaveBeenCalledWith(
            expect.objectContaining({

                title: "Test Project",
                description: null,
                link: null

            })
        );

    });


    it("should reject an invalid title before persistence", async () => {

        await expect(

            useCase.execute({
                title: "   ",
                serviceType: "internal_tool"
            })

        ).rejects.toThrow(InvalidFeaturedProjectError);

        expect(repository.create).not.toHaveBeenCalled();

    });


    it("should reject an invalid link before persistence", async () => {

        await expect(

            useCase.execute({
                title: "Test Project",
                link: "invalid-url",
                serviceType: "internal_tool"
            })

        ).rejects.toThrow(InvalidFeaturedProjectError);

        expect(repository.create).not.toHaveBeenCalled();

    });


    it("should propagate repository failures", async () => {

        const error = new Error("Database unavailable");

        repository.create.mockRejectedValue(error);

        await expect(

            useCase.execute({
                title: "Test Project",
                serviceType: "internal_tool"
            })

        ).rejects.toBe(error);

    });

});