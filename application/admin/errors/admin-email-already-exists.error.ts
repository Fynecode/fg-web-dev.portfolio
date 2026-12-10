import { ApplicationError } from "../../shared/errors/application.error.js";

export class AdminEmailAlreadyExistsError extends ApplicationError {

    constructor() {
        super("An administrator with this email already exists.");
    }

}