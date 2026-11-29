export class FeaturedProjectNotFoundError extends Error {
    constructor(id: string) {
        super(`Featured project with ID "${id}" was not found.`);
        this.name = "FeaturedProjectNotFoundError";
    }
}