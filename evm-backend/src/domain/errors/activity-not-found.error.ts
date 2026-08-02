import { DomainError } from "./domain.error";

export class ActivityNotFoundError extends DomainError {
    constructor(id: string) {
        super(`Activity with id "${id}" was not found`);
    }
}
