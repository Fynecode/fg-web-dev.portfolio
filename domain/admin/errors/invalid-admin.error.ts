import { DomainError } from
    "../../shared/domain.error.js";

export class InvalidAdminError extends DomainError {

    constructor(message: string) {
        super(message);
    }

}