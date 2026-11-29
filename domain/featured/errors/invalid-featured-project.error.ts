import { DomainError } from "../../shared/domain.error.js";

export class InvalidFeaturedProjectError extends DomainError {
    constructor() {
        super("Invalid featured project");
    }
}