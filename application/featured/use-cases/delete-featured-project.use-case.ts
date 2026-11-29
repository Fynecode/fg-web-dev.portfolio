import type { FeaturedProjectRepository } from "../../../domain/featured/repositories/featured-project.repository.js";
import type { MediaStorage } from "../ports/media/media-storage.js";

import { FeaturedProjectNotFoundError } from "../errors/featured-project-not-found.error.js";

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

        if (media.image) {
            await this.mediaStorage.deleteImage(
                media.image.storageKey
            );
        }

        if (media.video) {
            await this.mediaStorage.deleteVideo(
                media.video.storageKey
            );

            await this.mediaStorage.deleteImage(
                media.video.thumbnail.storageKey
            );
        }
    }
}