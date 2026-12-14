import { ApplicationError } from
    "../../shared/errors/application.error.js";

export class InvalidMediaUpdateError extends ApplicationError {

    constructor(message: string) {
        super(message);
    }
}
