import { DomainError } from "../../shared/domain.error.js";

export class InvalidEmailError extends DomainError {
    constructor() {
        super("Invalid email address");
    }
}