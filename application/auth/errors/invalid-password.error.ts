import { ApplicationError } from "../../shared/errors/application.error.js";

export class InvalidPasswordError extends ApplicationError {

    constructor(message: string) {
        super(message);
    }

}