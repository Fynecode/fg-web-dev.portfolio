import { ProjectMedia } from
    "../../domain/featured/value-objects/project-media.value-object.js";

import type {
    MediaFile,
    StoredMediaAsset
} from "../../application/featured/ports/media/media-storage.types.js";


export function createImageAsset(
    storageKey = "projects/image"
): StoredMediaAsset {

    return {
        url: `https://example.com/${storageKey}.jpg`,
        storageKey
    };

}


export function createVideoAsset(
    storageKey = "projects/video"
): StoredMediaAsset {

    return {
        url: `https://example.com/${storageKey}.mp4`,
        storageKey
    };

}


export function createImageFile(): MediaFile {

    return {
        data: new Uint8Array([1, 2, 3]),
        filename: "image.jpg",
        contentType: "image/jpeg"
    };

}


export function createVideoFile(): MediaFile {

    return {
        data: new Uint8Array([4, 5, 6]),
        filename: "video.mp4",
        contentType: "video/mp4"
    };

}


export function createProjectMedia(): ProjectMedia {

    return new ProjectMedia({

        image: createImageAsset(),

        video: {
            ...createVideoAsset(),
            thumbnail: createImageAsset(
                "projects/thumbnail"
            )
        }

    });

}