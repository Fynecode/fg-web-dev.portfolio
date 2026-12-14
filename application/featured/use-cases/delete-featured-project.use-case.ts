import type { FeaturedProjectRepository } from
    "../../../domain/featured/repositories/featured-project.repository.js";

import type { MediaStorage } from
    "../ports/media/media-storage.js";

import { FeaturedProjectNotFoundError } from
    "../errors/featured-project-not-found.error.js";

import { MediaCleanupFailedError } from
    "../errors/media-cleanup-failed.error.js";

export class DeleteFeaturedProjectUseCase {

    constructor(
        private readonly repository: FeaturedProjectRepository,
        private readonly mediaStorage: MediaStorage
    ) {}

    async execute(id: string): Promise<void> {

        const project = await this.repository.findById(id);

        if (!project) {
            throw new FeaturedProjectNotFoundError(id);
        }

        const media = project.media.toObject();

        const deleted = await this.repository.deleteById(id);

        if (!deleted) {
            throw new FeaturedProjectNotFoundError(id);
        }


        const assets: {
            storageKey: string;
            resourceType: "image" | "video";
        }[] = [];


        if (media.image) {
            assets.push({
                storageKey: media.image.storageKey,
                resourceType: "image"
            });
        }

        if (media.video) {
            assets.push(
                {
                    storageKey: media.video.storageKey,
                    resourceType: "video"
                },
                {
                    storageKey: media.video.thumbnail.storageKey,
                    resourceType: "image"
                }
            );
        }


        const results = await Promise.allSettled(
            assets.map(async ({ storageKey, resourceType }) => {

                if (resourceType === "image") {
                    await this.mediaStorage.deleteImage(storageKey);
                } else {
                    await this.mediaStorage.deleteVideo(storageKey);
                }

            })
        );


        const failedAssets = assets
            .filter((_, index) =>
                results[index]?.status === "rejected"
            )
            .map(asset => asset.storageKey);


        if (failedAssets.length > 0) {
            throw new MediaCleanupFailedError(failedAssets);
        }

    }

}