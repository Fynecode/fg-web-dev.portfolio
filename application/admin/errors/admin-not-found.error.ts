import { ApplicationError } from "../../shared/errors/application.error.js";

export class AdminNotFoundError extends ApplicationError {
    constructor() {
        super("Admin not found");
    }
}