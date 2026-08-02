import { Activity, assertNonNegativeAmount, assertValidName, assertValidPercentage } from "../../activity/activity.entity";
import { ActivityRepository, UpdateActivityData } from "../../repository/activity.repository";
import { ActivityNotFoundError } from "../../errors/activity-not-found.error";

export class UpdateActivityUseCase {
    constructor(private readonly activityRepository: ActivityRepository) {}

    async execute(id: string, input: UpdateActivityData): Promise<Activity> {
        Activity.assertValidId(id);

        const existingActivity = await this.activityRepository.findById(id);
        if (!existingActivity) {
            throw new ActivityNotFoundError(id);
        }

        const trimmedName = input.name !== undefined ? assertValidName(input.name) : undefined;

        if (input.budgetAtCompletion !== undefined) {
            assertNonNegativeAmount(input.budgetAtCompletion, "budgetAtCompletion");
        }

        if (input.actualCost !== undefined) {
            assertNonNegativeAmount(input.actualCost, "actualCost");
        }

        if (input.plannedProgressPercentage !== undefined) {
            assertValidPercentage(input.plannedProgressPercentage, "plannedProgressPercentage");
        }

        if (input.actualProgressPercentage !== undefined) {
            assertValidPercentage(input.actualProgressPercentage, "actualProgressPercentage");
        }

        return this.activityRepository.update(id, {
            ...(trimmedName !== undefined ? { name: trimmedName } : {}),
            ...(input.budgetAtCompletion !== undefined ? { budgetAtCompletion: input.budgetAtCompletion } : {}),
            ...(input.plannedProgressPercentage !== undefined
                ? { plannedProgressPercentage: input.plannedProgressPercentage }
                : {}),
            ...(input.actualProgressPercentage !== undefined
                ? { actualProgressPercentage: input.actualProgressPercentage }
                : {}),
            ...(input.actualCost !== undefined ? { actualCost: input.actualCost } : {}),
        });
    }
}
