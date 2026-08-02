import { Project } from "../project/project.entity";
import { InvalidActivityInputError } from "../errors/invalid-activity-input.error";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ActivityProps {
    id: string;
    name: string;
    budgetAtCompletion: number;
    plannedProgressPercentage: number;
    actualProgressPercentage: number;
    actualCost: number;
    projectId: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateActivityInput {
    name: string;
    budgetAtCompletion: number;
    plannedProgressPercentage: number;
    actualProgressPercentage: number;
    actualCost: number;
    projectId: string;
}

export class Activity {
    private constructor(private readonly props: ActivityProps) {}

    // Validates business invariants before a new Activity can exist. No EVM math here, just data shape.
    static create(
        input: CreateActivityInput,
    ): Pick<
        ActivityProps,
        "name" | "budgetAtCompletion" | "plannedProgressPercentage" | "actualProgressPercentage" | "actualCost" | "projectId"
    > {
        const name = assertValidName(input.name);

        Project.assertValidId(input.projectId);
        assertNonNegativeAmount(input.budgetAtCompletion, "budgetAtCompletion");
        assertNonNegativeAmount(input.actualCost, "actualCost");
        assertValidPercentage(input.plannedProgressPercentage, "plannedProgressPercentage");
        assertValidPercentage(input.actualProgressPercentage, "actualProgressPercentage");

        return {
            name,
            budgetAtCompletion: input.budgetAtCompletion,
            plannedProgressPercentage: input.plannedProgressPercentage,
            actualProgressPercentage: input.actualProgressPercentage,
            actualCost: input.actualCost,
            projectId: input.projectId,
        };
    }

    // Rehydrates an Activity already known to be valid (e.g. loaded from persistence).
    static reconstruct(props: ActivityProps): Activity {
        return new Activity(props);
    }

    // Guards against malformed ids reaching persistence (the id column is a Postgres UUID).
    static assertValidId(id: string): void {
        if (!UUID_PATTERN.test(id)) {
            throw new InvalidActivityInputError(`Invalid activity id: ${id}`);
        }
    }

    get id(): string {
        return this.props.id;
    }

    get name(): string {
        return this.props.name;
    }

    get budgetAtCompletion(): number {
        return this.props.budgetAtCompletion;
    }

    get plannedProgressPercentage(): number {
        return this.props.plannedProgressPercentage;
    }

    get actualProgressPercentage(): number {
        return this.props.actualProgressPercentage;
    }

    get actualCost(): number {
        return this.props.actualCost;
    }

    get projectId(): string {
        return this.props.projectId;
    }

    get createdAt(): Date {
        return this.props.createdAt;
    }

    get updatedAt(): Date {
        return this.props.updatedAt;
    }
}

function assertNonNegativeAmount(value: unknown, fieldName: string): asserts value is number {
    if (typeof value !== "number" || Number.isNaN(value) || value < 0) {
        throw new InvalidActivityInputError(`${fieldName} must be a number greater than or equal to 0`);
    }
}

function assertValidPercentage(value: unknown, fieldName: string): asserts value is number {
    if (typeof value !== "number" || Number.isNaN(value) || value < 0 || value > 100) {
        throw new InvalidActivityInputError(`${fieldName} must be a number between 0 and 100`);
    }
}

function assertValidName(name: unknown): string {
    if (typeof name !== "string" || !name.trim()) {
        throw new InvalidActivityInputError("Activity name must not be empty");
    }
    return name.trim();
}

export { assertNonNegativeAmount, assertValidPercentage, assertValidName };
