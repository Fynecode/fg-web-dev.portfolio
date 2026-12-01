import { Buffer } from "node:buffer";

import type {
    MediaStorage
} from "../../../application/featured/ports/media/media-storage.js";

import type {
    MediaFile,
    StoredMediaAsset
} from "../../../application/featured/ports/media/media-storage.types.js";

import { cloudinary } from "./cloudinary.config.js";

export class CloudinaryMediaStorage implements MediaStorage {

    async uploadImage(file: MediaFile): Promise<StoredMediaAsset> {
        return this.upload(file, "image");
    }

    async uploadVideo(file: MediaFile): Promise<StoredMediaAsset> {
        return this.upload(file, "video");
    }

    async deleteImage(storageKey: string): Promise<void> {
        await this.delete(storageKey, "image");
    }

    async deleteVideo(storageKey: string): Promise<void> {
        await this.delete(storageKey, "video");
    }

    private async upload(
        file: MediaFile,
        resourceType: "image" | "video"
    ): Promise<StoredMediaAsset> {

        return new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    resource_type: resourceType,
                    folder: "fynecode/featured-projects",
                    use_filename: true,
                    unique_filename: true,
                    overwrite: false
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                        return;
                    }

                    if (!result) {
                        reject(
                            new Error("Cloudinary returned no upload result.")
                        );
                        return;
                    }

                    resolve({
                        url: result.secure_url,
                        storageKey: result.public_id
                    });
                }
            );

            uploadStream.end(Buffer.from(file.data));
        });
    }

    private async delete(
        storageKey: string,
        resourceType: "image" | "video"
    ): Promise<void> {

        const result = await cloudinary.uploader.destroy(
            storageKey,
            {
                resource_type: resourceType,
                invalidate: true
            }
        );

        if (result.result !== "ok" && result.result !== "not found") {
            throw new Error(
                `Cloudinary failed to delete asset: ${storageKey}`
            );
        }
    }
}