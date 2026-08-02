import { InvalidProjectInputError } from "../errors/invalid-project-input.error";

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
        const name = input.name?.trim();
        if (!name) {
            throw new InvalidProjectInputError("Project name must not be empty");
        }

        return {
            name,
            description: input.description?.trim() || null,
        };
    }

    // Rehydrates a Project already known to be valid (e.g. loaded from persistence).
    static reconstruct(props: ProjectProps): Project {
        return new Project(props);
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
