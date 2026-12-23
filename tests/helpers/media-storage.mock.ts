import { vi } from "vitest";

import type { MediaStorage } from
    "../../application/featured/ports/media/media-storage.js";


export function createMediaStorageMock() {

    return {

        uploadImage: vi.fn<MediaStorage["uploadImage"]>(),

        uploadVideo: vi.fn<MediaStorage["uploadVideo"]>(),

        deleteImage: vi.fn<MediaStorage["deleteImage"]>()
            .mockResolvedValue(undefined),

        deleteVideo: vi.fn<MediaStorage["deleteVideo"]>()
            .mockResolvedValue(undefined)

    } satisfies MediaStorage;

}