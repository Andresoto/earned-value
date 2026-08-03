import { DomainError } from "./domain.error";

export class ProjectNotFoundError extends DomainError {
    constructor(id: string) {
        super(`Project with id "${id}" was not found`);
    }
}
