
export interface ImageAssetProps {
    url: string;
    storageKey: string;
}

export interface VideoAssetProps {
    url: string;
    storageKey: string;
    thumbnail: ImageAssetProps;
}

export interface ProjectMediaProps {
    image: ImageAssetProps | null;
    video: VideoAssetProps | null;
}

export class InvalidProjectMediaError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InvalidProjectMediaError";
    }
}

export class ImageAsset {
    private readonly _url: string;
    private readonly _storageKey: string;

    constructor(props: ImageAssetProps) {
        this._url = ImageAsset.validateUrl(props.url);
        this._storageKey = ImageAsset.validateStorageKey(props.storageKey);
    }

    get url(): string {
        return this._url;
    }

    get storageKey(): string {
        return this._storageKey;
    }

    private static validateUrl(url: string): string {
        const normalizedUrl = url.trim();

        try {
            const parsedUrl = new URL(normalizedUrl);

            if (
                parsedUrl.protocol !== "http:" &&
                parsedUrl.protocol !== "https:"
            ) {
                throw new Error();
            }

            return normalizedUrl;
        } catch {
            throw new InvalidProjectMediaError(
                "Image URL must be a valid HTTP or HTTPS URL."
            );
        }
    }

    private static validateStorageKey(storageKey: string): string {
        const normalizedKey = storageKey.trim();

        if (!normalizedKey) {
            throw new InvalidProjectMediaError(
                "Image storage key cannot be empty."
            );
        }

        return normalizedKey;
    }
}

export class VideoAsset {
    private readonly _url: string;
    private readonly _storageKey: string;
    private readonly _thumbnail: ImageAsset;

    constructor(props: VideoAssetProps) {
        this._url = VideoAsset.validateUrl(props.url);
        this._storageKey = VideoAsset.validateStorageKey(props.storageKey);
        this._thumbnail = new ImageAsset(props.thumbnail);
    }

    get url(): string {
        return this._url;
    }

    get storageKey(): string {
        return this._storageKey;
    }

    get thumbnail(): ImageAsset {
        return this._thumbnail;
    }

    private static validateUrl(url: string): string {
        const normalizedUrl = url.trim();

        try {
            const parsedUrl = new URL(normalizedUrl);

            if (
                parsedUrl.protocol !== "http:" &&
                parsedUrl.protocol !== "https:"
            ) {
                throw new Error();
            }

            return normalizedUrl;
        } catch {
            throw new InvalidProjectMediaError(
                "Video URL must be a valid HTTP or HTTPS URL."
            );
        }
    }

    private static validateStorageKey(storageKey: string): string {
        const normalizedKey = storageKey.trim();

        if (!normalizedKey) {
            throw new InvalidProjectMediaError(
                "Video storage key cannot be empty."
            );
        }

        return normalizedKey;
    }
}

export class ProjectMedia {
    private readonly _image: ImageAsset | null;
    private readonly _video: VideoAsset | null;

    constructor(props: ProjectMediaProps) {
        this._image = props.image
            ? new ImageAsset(props.image)
            : null;

        this._video = props.video
            ? new VideoAsset(props.video)
            : null;
    }

    get image(): ImageAsset | null {
        return this._image;
    }

    get video(): VideoAsset | null {
        return this._video;
    }

    hasImage(): boolean {
        return this._image !== null;
    }

    hasVideo(): boolean {
        return this._video !== null;
    }

    isEmpty(): boolean {
        return !this.hasImage() && !this.hasVideo();
    }

    toObject(): ProjectMediaProps {
        return {
            image: this._image
                ? {
                    url: this._image.url,
                    storageKey: this._image.storageKey
                }
                : null,

            video: this._video
                ? {
                    url: this._video.url,
                    storageKey: this._video.storageKey,
                    thumbnail: {
                        url: this._video.thumbnail.url,
                        storageKey: this._video.thumbnail.storageKey
                    }
                }
                : null
        };
    }
}
