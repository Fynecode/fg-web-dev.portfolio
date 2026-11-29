export class MediaCleanupFailedError extends Error {
    constructor(
        public readonly failedStorageKeys: string[]
    ) {
        super(
            "The project was updated, but some previous media assets could not be deleted."
        );

        this.name = "MediaCleanupFailedError";
    }
}