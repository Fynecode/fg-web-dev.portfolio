export interface MediaFile {
    data: Uint8Array;
    filename: string;
    contentType: string;
}

export interface StoredMediaAsset {
    url: string;
    storageKey: string;
}