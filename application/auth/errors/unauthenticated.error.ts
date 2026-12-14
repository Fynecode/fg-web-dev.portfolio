import { ApplicationError } from
    "../../shared/errors/application.error.js";

export class UnauthenticatedError extends ApplicationError {

    constructor() {
        super("Authentication is required.");
    }

}