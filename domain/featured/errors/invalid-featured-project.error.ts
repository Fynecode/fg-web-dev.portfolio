import { DomainError } from "../../shared/domain.error.js";

export class InvalidFeaturedProjectError extends DomainError {
    constructor(message: string | null) {
        super(message ?? "Invalid featured project");
    }
}