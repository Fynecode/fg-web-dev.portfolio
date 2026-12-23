import { describe, it, expect, beforeEach } from "vitest";

import { UpdateFeaturedProjectMediaUseCase } from
    "../../../../application/featured/use-cases/update-featured-project-media.use-case.js";

import { FeaturedProjectNotFoundError } from
    "../../../../application/featured/errors/featured-project-not-found.error.js";

import { InvalidMediaUpdateError } from
    "../../../../application/featured/errors/invalid-media-update.error.js";

import { MediaUpdateRollbackError } from
    "../../../../application/featured/errors/media-update-rollback.error.js";

import { MediaCleanupFailedError } from
    "../../../../application/featured/errors/media-cleanup-failed.error.js";

import { createFeaturedProject } from
    "../../../fixtures/featured-project.fixture.js";

import {
    createImageAsset,
    createVideoAsset,
    createImageFile,
    createVideoFile,
    createProjectMedia
} from "../../../fixtures/media.fixture.js";

import { createFeaturedProjectRepositoryMock } from
    "../../../helpers/featured-project-repository.mock.js";

import { createMediaStorageMock } from
    "../../../helpers/media-storage.mock.js";


describe("UpdateFeaturedProjectMediaUseCase", () => {

    let repository: ReturnType<
        typeof createFeaturedProjectRepositoryMock
    >;

    let mediaStorage: ReturnType<
        typeof createMediaStorageMock
    >;

    let useCase: UpdateFeaturedProjectMediaUseCase;


    beforeEach(() => {

        repository = createFeaturedProjectRepositoryMock();

        mediaStorage = createMediaStorageMock();

        useCase = new UpdateFeaturedProjectMediaUseCase(
            repository,
            mediaStorage
        );

        repository.update.mockImplementation(
            async project => project
        );

    });


    describe("Validation", () => {

        it("should reject a missing project", async () => {

            repository.findById.mockResolvedValue(null);

            await expect(

                useCase.execute("unknown-id", {
                    image: createImageFile()
                })

            ).rejects.toThrow(FeaturedProjectNotFoundError);

            expect(mediaStorage.uploadImage)
                .not.toHaveBeenCalled();

            expect(repository.update)
                .not.toHaveBeenCalled();

        });


        it("should reject an empty media update", async () => {

            const project = createFeaturedProject();

            repository.findById.mockResolvedValue(project);

            await expect(
                useCase.execute(project.id, {})
            ).rejects.toThrow(InvalidMediaUpdateError);

            expect(repository.update)
                .not.toHaveBeenCalled();

        });


        it("should require a thumbnail for a new video", async () => {

            const project = createFeaturedProject();

            repository.findById.mockResolvedValue(project);

            await expect(

                useCase.execute(project.id, {
                    video: createVideoFile()
                })

            ).rejects.toThrow(InvalidMediaUpdateError);

            expect(mediaStorage.uploadVideo)
                .not.toHaveBeenCalled();

        });


        it("should reject a thumbnail without an existing video", async () => {

            const project = createFeaturedProject();

            repository.findById.mockResolvedValue(project);

            await expect(

                useCase.execute(project.id, {
                    thumbnail: createImageFile()
                })

            ).rejects.toThrow(InvalidMediaUpdateError);

            expect(mediaStorage.uploadImage)
                .not.toHaveBeenCalled();

        });


        it("should reject a thumbnail while removing its video", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            repository.findById.mockResolvedValue(project);

            await expect(

                useCase.execute(project.id, {

                    video: null,

                    thumbnail: createImageFile()

                })

            ).rejects.toThrow(InvalidMediaUpdateError);

            expect(repository.update)
                .not.toHaveBeenCalled();

        });

    });


    describe("Successful media updates", () => {

        it("should upload and persist a new image", async () => {

            const project = createFeaturedProject();

            const file = createImageFile();

            const asset = createImageAsset("projects/new-image");

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadImage.mockResolvedValue(asset);

            const result = await useCase.execute(project.id, {
                image: file
            });

            expect(mediaStorage.uploadImage)
                .toHaveBeenCalledWith(file);

            expect(result.media.toObject().image)
                .toEqual(asset);

            expect(repository.update)
                .toHaveBeenCalledWith(project);

            expect(mediaStorage.deleteImage)
                .not.toHaveBeenCalled();

        });


        it("should replace an existing image", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            const asset = createImageAsset("projects/new-image");

            const originalVideo = project.media.toObject().video;

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadImage.mockResolvedValue(asset);

            const result = await useCase.execute(project.id, {
                image: createImageFile()
            });

            expect(result.media.toObject().image)
                .toEqual(asset);

            expect(result.media.toObject().video)
                .toEqual(originalVideo);

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith("projects/image");

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledOnce();

            expect(mediaStorage.deleteVideo)
                .not.toHaveBeenCalled();

        });


        it("should remove an existing image", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            repository.findById.mockResolvedValue(project);

            const result = await useCase.execute(project.id, {
                image: null
            });

            expect(result.media.image).toBeNull();

            expect(result.media.hasVideo()).toBe(true);

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith("projects/image");

            expect(mediaStorage.uploadImage)
                .not.toHaveBeenCalled();

        });


        it("should upload a video with its thumbnail", async () => {

            const project = createFeaturedProject();

            const video = createVideoAsset("projects/new-video");

            const thumbnail = createImageAsset(
                "projects/new-thumbnail"
            );

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadVideo.mockResolvedValue(video);

            mediaStorage.uploadImage.mockResolvedValue(thumbnail);

            const result = await useCase.execute(project.id, {

                video: createVideoFile(),

                thumbnail: createImageFile()

            });

            expect(result.media.toObject().video).toEqual({

                ...video,

                thumbnail

            });

            expect(mediaStorage.deleteVideo)
                .not.toHaveBeenCalled();

            expect(mediaStorage.deleteImage)
                .not.toHaveBeenCalled();

        });


        it("should replace a video and its previous thumbnail", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            const originalImage = project.media.toObject().image;

            const video = createVideoAsset("projects/new-video");

            const thumbnail = createImageAsset(
                "projects/new-thumbnail"
            );

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadVideo.mockResolvedValue(video);

            mediaStorage.uploadImage.mockResolvedValue(thumbnail);

            const result = await useCase.execute(project.id, {

                video: createVideoFile(),

                thumbnail: createImageFile()

            });

            expect(result.media.toObject().video).toEqual({
                ...video,
                thumbnail
            });

            expect(result.media.toObject().image)
                .toEqual(originalImage);

            expect(mediaStorage.deleteVideo)
                .toHaveBeenCalledWith("projects/video");

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith("projects/thumbnail");

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledOnce();

        });


        it("should replace only the video thumbnail", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            const thumbnail = createImageAsset(
                "projects/new-thumbnail"
            );

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadImage.mockResolvedValue(thumbnail);

            const result = await useCase.execute(project.id, {
                thumbnail: createImageFile()
            });

            expect(result.media.video?.storageKey)
                .toBe("projects/video");

            expect(result.media.video?.thumbnail.storageKey)
                .toBe(thumbnail.storageKey);

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith("projects/thumbnail");

            expect(mediaStorage.uploadVideo)
                .not.toHaveBeenCalled();

            expect(mediaStorage.deleteVideo)
                .not.toHaveBeenCalled();

        });


        it("should remove a video together with its thumbnail", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            repository.findById.mockResolvedValue(project);

            const result = await useCase.execute(project.id, {
                video: null
            });

            expect(result.media.video).toBeNull();

            expect(result.media.hasImage()).toBe(true);

            expect(mediaStorage.deleteVideo)
                .toHaveBeenCalledWith("projects/video");

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith("projects/thumbnail");

        });


        it("should remove all media", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            repository.findById.mockResolvedValue(project);

            const result = await useCase.execute(project.id, {

                image: null,

                video: null

            });

            expect(result.media.isEmpty()).toBe(true);

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledTimes(2);

            expect(mediaStorage.deleteVideo)
                .toHaveBeenCalledOnce();

        });


        it("should preserve assets with unchanged storage keys", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadImage.mockResolvedValue(
                createImageAsset("projects/image")
            );

            await useCase.execute(project.id, {
                image: createImageFile()
            });

            expect(mediaStorage.deleteImage)
                .not.toHaveBeenCalled();

        });

    });


    describe("Rollback", () => {

        it("should propagate an initial upload failure", async () => {

            const project = createFeaturedProject();

            const error = new Error("Upload failed");

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadImage.mockRejectedValue(error);

            await expect(

                useCase.execute(project.id, {
                    image: createImageFile()
                })

            ).rejects.toBe(error);

            expect(repository.update)
                .not.toHaveBeenCalled();

            expect(mediaStorage.deleteImage)
                .not.toHaveBeenCalled();

        });


        it("should remove an uploaded video if its thumbnail fails", async () => {

            const project = createFeaturedProject();

            const video = createVideoAsset("projects/new-video");

            const error = new Error("Thumbnail upload failed");

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadVideo.mockResolvedValue(video);

            mediaStorage.uploadImage.mockRejectedValue(error);

            await expect(

                useCase.execute(project.id, {

                    video: createVideoFile(),

                    thumbnail: createImageFile()

                })

            ).rejects.toBe(error);

            expect(mediaStorage.deleteVideo)
                .toHaveBeenCalledWith(video.storageKey);

            expect(repository.update)
                .not.toHaveBeenCalled();

        });


        it("should remove newly uploaded assets when persistence fails", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            const image = createImageAsset("projects/new-image");

            const video = createVideoAsset("projects/new-video");

            const thumbnail = createImageAsset(
                "projects/new-thumbnail"
            );

            const error = new Error("Database unavailable");

            repository.findById.mockResolvedValue(project);

            repository.update.mockRejectedValue(error);

            mediaStorage.uploadImage
                .mockResolvedValueOnce(image)
                .mockResolvedValueOnce(thumbnail);

            mediaStorage.uploadVideo.mockResolvedValue(video);

            await expect(

                useCase.execute(project.id, {

                    image: createImageFile(),

                    video: createVideoFile(),

                    thumbnail: createImageFile()

                })

            ).rejects.toBe(error);

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith(image.storageKey);

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith(thumbnail.storageKey);

            expect(mediaStorage.deleteVideo)
                .toHaveBeenCalledWith(video.storageKey);

            expect(mediaStorage.deleteImage)
                .not.toHaveBeenCalledWith("projects/image");

            expect(mediaStorage.deleteImage)
                .not.toHaveBeenCalledWith("projects/thumbnail");

            expect(mediaStorage.deleteVideo)
                .not.toHaveBeenCalledWith("projects/video");

        });


        it("should roll back uploads when persistence returns null", async () => {

            const project = createFeaturedProject();

            const image = createImageAsset("projects/new-image");

            repository.findById.mockResolvedValue(project);

            repository.update.mockResolvedValue(null);

            mediaStorage.uploadImage.mockResolvedValue(image);

            await expect(

                useCase.execute(project.id, {
                    image: createImageFile()
                })

            ).rejects.toThrow(FeaturedProjectNotFoundError);

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith(image.storageKey);

        });


        it("should report a failed rollback", async () => {

            const project = createFeaturedProject();

            const image = createImageAsset("projects/new-image");

            repository.findById.mockResolvedValue(project);

            repository.update.mockRejectedValue(
                new Error("Database unavailable")
            );

            mediaStorage.uploadImage.mockResolvedValue(image);

            mediaStorage.deleteImage.mockRejectedValue(
                new Error("Cleanup failed")
            );

            await expect(

                useCase.execute(project.id, {
                    image: createImageFile()
                })

            ).rejects.toThrow(MediaUpdateRollbackError);

        });

    });


    describe("Post-persistence cleanup", () => {

        it("should complete persistence before deleting replaced assets", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadImage.mockResolvedValue(
                createImageAsset("projects/new-image")
            );

            let persisted = false;

            repository.update.mockImplementation(async project => {

                await Promise.resolve();

                persisted = true;

                return project;

            });

            mediaStorage.deleteImage.mockImplementation(async () => {

                expect(persisted).toBe(true);

            });

            await useCase.execute(project.id, {
                image: createImageFile()
            });

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledOnce();

        });


        it("should preserve new assets when old asset cleanup fails", async () => {

            const project = createFeaturedProject({
                media: createProjectMedia()
            });

            const image = createImageAsset("projects/new-image");

            repository.findById.mockResolvedValue(project);

            mediaStorage.uploadImage.mockResolvedValue(image);

            mediaStorage.deleteImage.mockRejectedValue(
                new Error("Cleanup failed")
            );

            await expect(

                useCase.execute(project.id, {
                    image: createImageFile()
                })

            ).rejects.toThrow(MediaCleanupFailedError);

            expect(repository.update)
                .toHaveBeenCalledOnce();

            expect(mediaStorage.deleteImage)
                .toHaveBeenCalledWith("projects/image");

            expect(mediaStorage.deleteImage)
                .not.toHaveBeenCalledWith(image.storageKey);

        });

    });

});