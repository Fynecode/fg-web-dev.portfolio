import { ApplicationError } from "../../shared/errors/application.error.js";

export class InvalidCredentialsError extends ApplicationError {
    constructor() {
        super("Invalid email or password");
    }
}