import type {
    MediaFile,
    StoredMediaAsset
} from "./media-storage.types.js";

export interface MediaStorage {
    uploadImage(
        file: MediaFile
    ): Promise<StoredMediaAsset>;

    uploadVideo(
        file: MediaFile
    ): Promise<StoredMediaAsset>;

    deleteImage(
        storageKey: string
    ): Promise<void>;

    deleteVideo(
        storageKey: string
    ): Promise<void>;
}