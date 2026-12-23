import { describe, it, expect, beforeEach } from "vitest";

import { DeleteFeaturedProjectUseCase } from
    "../../../../application/featured/use-cases/delete-featured-project.use-case.js";

import { FeaturedProjectNotFoundError } from
    "../../../../application/featured/errors/featured-project-not-found.error.js";

import { MediaCleanupFailedError } from
    "../../../../application/featured/errors/media-cleanup-failed.error.js";

import { createFeaturedProject } from
    "../../../fixtures/featured-project.fixture.js";

import { createProjectMedia } from
    "../../../fixtures/media.fixture.js";

import { createFeaturedProjectRepositoryMock } from
    "../../../helpers/featured-project-repository.mock.js";

import { createMediaStorageMock } from
    "../../../helpers/media-storage.mock.js";


describe("DeleteFeaturedProjectUseCase", () => {

    let repository: ReturnType<
        typeof createFeaturedProjectRepositoryMock
    >;

    let mediaStorage: ReturnType<
        typeof createMediaStorageMock
    >;

    let useCase: DeleteFeaturedProjectUseCase;


    beforeEach(() => {

        repository = createFeaturedProjectRepositoryMock();

        mediaStorage = createMediaStorageMock();

        useCase = new DeleteFeaturedProjectUseCase(
            repository,
            mediaStorage
        );

    });


    it("should delete a project without media", async () => {

        const project = createFeaturedProject();

        repository.findById.mockResolvedValue(project);

        repository.deleteById.mockResolvedValue(true);

        await useCase.execute(project.id);

        expect(repository.deleteById)
            .toHaveBeenCalledWith(project.id);

        expect(mediaStorage.deleteImage)
            .not.toHaveBeenCalled();

        expect(mediaStorage.deleteVideo)
            .not.toHaveBeenCalled();

    });


    it("should delete all associated media assets", async () => {

        const project = createFeaturedProject({
            media: createProjectMedia()
        });

        repository.findById.mockResolvedValue(project);

        repository.deleteById.mockResolvedValue(true);

        await useCase.execute(project.id);

        expect(mediaStorage.deleteImage)
            .toHaveBeenCalledWith("projects/image");

        expect(mediaStorage.deleteImage)
            .toHaveBeenCalledWith("projects/thumbnail");

        expect(mediaStorage.deleteVideo)
            .toHaveBeenCalledWith("projects/video");

        expect(mediaStorage.deleteImage)
            .toHaveBeenCalledTimes(2);

        expect(mediaStorage.deleteVideo)
            .toHaveBeenCalledOnce();

    });


    it("should complete database deletion before media cleanup", async () => {

        const project = createFeaturedProject({
            media: createProjectMedia()
        });

        repository.findById.mockResolvedValue(project);

        let databaseDeleted = false;

        repository.deleteById.mockImplementation(async () => {

            await Promise.resolve();

            databaseDeleted = true;

            return true;

        });

        mediaStorage.deleteImage.mockImplementation(async () => {

            expect(databaseDeleted).toBe(true);

        });

        mediaStorage.deleteVideo.mockImplementation(async () => {

            expect(databaseDeleted).toBe(true);

        });

        await useCase.execute(project.id);

        expect(mediaStorage.deleteImage)
            .toHaveBeenCalledTimes(2);

        expect(mediaStorage.deleteVideo)
            .toHaveBeenCalledOnce();

    });


    it("should reject a missing project", async () => {

        repository.findById.mockResolvedValue(null);

        await expect(
            useCase.execute("unknown-id")
        ).rejects.toThrow(FeaturedProjectNotFoundError);

        expect(repository.deleteById)
            .not.toHaveBeenCalled();

        expect(mediaStorage.deleteImage)
            .not.toHaveBeenCalled();

        expect(mediaStorage.deleteVideo)
            .not.toHaveBeenCalled();

    });


    it("should preserve media when deletion returns false", async () => {

        const project = createFeaturedProject({
            media: createProjectMedia()
        });

        repository.findById.mockResolvedValue(project);

        repository.deleteById.mockResolvedValue(false);

        await expect(
            useCase.execute(project.id)
        ).rejects.toThrow(FeaturedProjectNotFoundError);

        expect(mediaStorage.deleteImage)
            .not.toHaveBeenCalled();

        expect(mediaStorage.deleteVideo)
            .not.toHaveBeenCalled();

    });


    it("should preserve media when database deletion fails", async () => {

        const project = createFeaturedProject({
            media: createProjectMedia()
        });

        const error = new Error("Database unavailable");

        repository.findById.mockResolvedValue(project);

        repository.deleteById.mockRejectedValue(error);

        await expect(
            useCase.execute(project.id)
        ).rejects.toBe(error);

        expect(mediaStorage.deleteImage)
            .not.toHaveBeenCalled();

        expect(mediaStorage.deleteVideo)
            .not.toHaveBeenCalled();

    });


    it("should attempt all media deletions despite a cleanup failure", async () => {

        const project = createFeaturedProject({
            media: createProjectMedia()
        });

        repository.findById.mockResolvedValue(project);

        repository.deleteById.mockResolvedValue(true);

        mediaStorage.deleteImage.mockRejectedValueOnce(
            new Error("Storage unavailable")
        );

        await expect(
            useCase.execute(project.id)
        ).rejects.toThrow(MediaCleanupFailedError);

        expect(mediaStorage.deleteImage)
            .toHaveBeenCalledTimes(2);

        expect(mediaStorage.deleteVideo)
            .toHaveBeenCalledOnce();

    });

});