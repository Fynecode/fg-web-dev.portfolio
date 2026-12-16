import type { FeaturedProjectRepository } from "../../../domain/featured/repositories/featured-project.repository.js";

import type { FeaturedProject } from
    "../../../domain/featured/entities/featured-project.entity.js";

import { InvalidMediaUpdateError } from
    "../errors/invalid-media-update.error.js";

import { ProjectMedia } from "../../../domain/featured/value-objects/project-media.value-object.js";

import type { MediaStorage } from "../ports/media/media-storage.js";

import type {
    MediaFile,
    StoredMediaAsset
} from "../ports/media/media-storage.types.js";

import { FeaturedProjectNotFoundError } from "../errors/featured-project-not-found.error.js";

import { MediaUpdateRollbackError } from "../errors/media-update-rollback.error.js";

import { MediaCleanupFailedError } from "../errors/media-cleanup-failed.error.js";

export interface UpdateFeaturedProjectMediaInput {
    image?: MediaFile | null;
    video?: MediaFile | null;
    thumbnail?: MediaFile;
}

type UploadedAsset = {
    asset: StoredMediaAsset;
    resourceType: "image" | "video";
};

type MediaSnapshot = ReturnType<ProjectMedia["toObject"]>;

export class UpdateFeaturedProjectMediaUseCase {
    constructor(
        private readonly repository: FeaturedProjectRepository,
        private readonly mediaStorage: MediaStorage
    ) {}

    
    async execute(
        id: string,
        input: UpdateFeaturedProjectMediaInput
    ): Promise<FeaturedProject> {

        const project = await this.repository.findById(id);

        if (!project) {
            throw new FeaturedProjectNotFoundError(id);
        }

        if (
            input.image === undefined &&
            input.video === undefined &&
            input.thumbnail === undefined
        ) {
            throw new InvalidMediaUpdateError(
                "At least one media change must be provided."
            );
        }

        const oldMedia = project.media.toObject();

        this.validateInput(input, oldMedia);

        const uploadedAssets: UploadedAsset[] = [];

        let updatedProject: FeaturedProject;

        try {

            const newMedia = await this.buildMedia(
                oldMedia,
                input,
                uploadedAssets
            );

            project.updateMedia(newMedia);

            const result = await this.repository.update(project);

            if (!result) {
                throw new FeaturedProjectNotFoundError(id);
            }

            updatedProject = result;

        } catch (error) {

            const cleanupErrors =
                await this.cleanupUploadedAssets(uploadedAssets);

            if (cleanupErrors.length > 0) {
                throw new MediaUpdateRollbackError([
                    ...(error instanceof Error ? [error] : []),
                    ...cleanupErrors
                ]);
            }

            throw error;

        }


        const cleanupErrors = await this.deleteReplacedAssets(
            oldMedia,
            updatedProject.media.toObject()
        );

        if (cleanupErrors.length > 0) {
            throw new MediaCleanupFailedError(
                cleanupErrors.map(error => error.storageKey)
            );
        }

        return updatedProject;

    }

    private validateInput(
        input: UpdateFeaturedProjectMediaInput,
        currentMedia: MediaSnapshot
    ): void {

        if (input.video && !input.thumbnail) {

            throw new InvalidMediaUpdateError(
                "A thumbnail is required when uploading a new video."
            );

        }


        if (
            input.thumbnail &&
            (
                input.video === null ||
                (!input.video && !currentMedia.video)
            )
        ) {

            throw new InvalidMediaUpdateError(
                "A thumbnail can only be updated when a video exists or is being uploaded."
            );

        }

    }

    private async buildMedia(
        currentMedia: MediaSnapshot,
        input: UpdateFeaturedProjectMediaInput,
        uploadedAssets: UploadedAsset[]
    ): Promise<ProjectMedia> {
        let image = currentMedia.image;
        let video = currentMedia.video;

        if (input.image !== undefined) {
            image = input.image
                ? await this.uploadImage(input.image, uploadedAssets)
                : null;
        }

        if (input.video === null) {
            video = null;
        } else if (input.video) {
            const uploadedVideo = await this.uploadVideo(
                input.video,
                uploadedAssets
            );

            const uploadedThumbnail = await this.uploadImage(
                input.thumbnail!,
                uploadedAssets
            );

            video = {
                ...uploadedVideo,
                thumbnail: uploadedThumbnail
            };
        } else if (input.thumbnail) {
            const uploadedThumbnail = await this.uploadImage(
                input.thumbnail,
                uploadedAssets
            );

            video = {
                ...currentMedia.video!,
                thumbnail: uploadedThumbnail
            };
        }

        return new ProjectMedia({
            image,
            video
        });
    }

    private async uploadImage(
        file: MediaFile,
        uploadedAssets: UploadedAsset[]
    ): Promise<StoredMediaAsset> {
        const asset = await this.mediaStorage.uploadImage(file);

        uploadedAssets.push({
            asset,
            resourceType: "image"
        });

        return asset;
    }

    private async uploadVideo(
        file: MediaFile,
        uploadedAssets: UploadedAsset[]
    ): Promise<StoredMediaAsset> {
        const asset = await this.mediaStorage.uploadVideo(file);

        uploadedAssets.push({
            asset,
            resourceType: "video"
        });

        return asset;
    }

    private async cleanupUploadedAssets(
        assets: UploadedAsset[]
    ): Promise<Error[]> {
        const results = await Promise.allSettled(
            assets.map(({ asset, resourceType }) =>
                resourceType === "image"
                    ? this.mediaStorage.deleteImage(asset.storageKey)
                    : this.mediaStorage.deleteVideo(asset.storageKey)
            )
        );

        return results.flatMap(result =>
            result.status === "rejected"
                ? [
                    result.reason instanceof Error
                        ? result.reason
                        : new Error(String(result.reason))
                ]
                : []
        );
    }

    private async deleteReplacedAssets(
        oldMedia: MediaSnapshot,
        newMedia: MediaSnapshot
    ): Promise<{ storageKey: string }[]> {
        const assetsToDelete: {
            storageKey: string;
            resourceType: "image" | "video";
        }[] = [];

        if (
            oldMedia.image &&
            oldMedia.image.storageKey !== newMedia.image?.storageKey
        ) {
            assetsToDelete.push({
                storageKey: oldMedia.image.storageKey,
                resourceType: "image"
            });
        }

        if (
            oldMedia.video &&
            oldMedia.video.storageKey !== newMedia.video?.storageKey
        ) {
            assetsToDelete.push({
                storageKey: oldMedia.video.storageKey,
                resourceType: "video"
            });
        }

        if (
            oldMedia.video?.thumbnail.storageKey &&
            oldMedia.video.thumbnail.storageKey !==
                newMedia.video?.thumbnail.storageKey
        ) {
            assetsToDelete.push({
                storageKey: oldMedia.video.thumbnail.storageKey,
                resourceType: "image"
            });
        }

        const results = await Promise.allSettled(
            assetsToDelete.map(({ storageKey, resourceType }) =>
                resourceType === "image"
                    ? this.mediaStorage.deleteImage(storageKey)
                    : this.mediaStorage.deleteVideo(storageKey)
            )
        );

        return results.flatMap((result, index) =>
            result.status === "rejected"
                ? [{ storageKey: assetsToDelete[index].storageKey }]
                : []
        );
    }
}