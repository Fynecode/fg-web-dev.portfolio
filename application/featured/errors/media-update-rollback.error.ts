export class MediaUpdateRollbackError extends AggregateError {
    constructor(errors: Error[]) {
        super(
            errors,
            "Media update failed and some uploaded assets could not be cleaned up."
        );

        this.name = "MediaUpdateRollbackError";
    }
}