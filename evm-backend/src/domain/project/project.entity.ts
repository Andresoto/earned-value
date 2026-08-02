import { InvalidProjectInputError } from "../errors/invalid-project-input.error";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ProjectProps {
    id: string;
    name: string;
    description: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateProjectInput {
    name: string;
    description?: string | null;
}

export class Project {
    private constructor(private readonly props: ProjectProps) {}

    // Validates business invariants before a new Project can exist.
    static create(input: CreateProjectInput): Pick<ProjectProps, "name" | "description"> {
        const name = assertValidName(input.name);
        const description = assertValidDescription(input.description);

        return { name, description };
    }

    // Rehydrates a Project already known to be valid (e.g. loaded from persistence).
    static reconstruct(props: ProjectProps): Project {
        return new Project(props);
    }

    // Guards against malformed ids reaching persistence (the id column is a Postgres UUID).
    static assertValidId(id: string): void {
        if (!UUID_PATTERN.test(id)) {
            throw new InvalidProjectInputError(`Invalid project id: ${id}`);
        }
    }

    get id(): string {
        return this.props.id;
    }

    get name(): string {
        return this.props.name;
    }

    get description(): string | null {
        return this.props.description;
    }

    get createdAt(): Date {
        return this.props.createdAt;
    }

    get updatedAt(): Date {
        return this.props.updatedAt;
    }
}

function assertValidName(name: unknown): string {
    if (typeof name !== "string" || !name.trim()) {
        throw new InvalidProjectInputError("Project name must not be empty");
    }
    return name.trim();
}

function assertValidDescription(description: unknown): string | null {
    if (description === undefined || description === null) {
        return null;
    }
    if (typeof description !== "string") {
        throw new InvalidProjectInputError("Project description must be a string");
    }
    return description.trim() || null;
}

export { assertValidName, assertValidDescription };
