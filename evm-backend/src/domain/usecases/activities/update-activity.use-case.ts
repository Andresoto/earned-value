import { Activity } from "../../activity/activity.entity";
import { ActivityRepository, UpdateActivityData } from "../../repository/activity.repository";
import { ActivityNotFoundError } from "../../errors/activity-not-found.error";
import { InvalidActivityInputError } from "../../errors/invalid-activity-input.error";

export class UpdateActivityUseCase {
    constructor(private readonly activityRepository: ActivityRepository) {}

    async execute(id: string, input: UpdateActivityData): Promise<Activity> {
        Activity.assertValidId(id);

        const existingActivity = await this.activityRepository.findById(id);
        if (!existingActivity) {
            throw new ActivityNotFoundError(id);
        }

        const trimmedName = input.name?.trim();
        if (input.name !== undefined && !trimmedName) {
            throw new InvalidActivityInputError("Activity name must not be empty");
        }

        if (input.budgetAtCompletion !== undefined && input.budgetAtCompletion < 0) {
            throw new InvalidActivityInputError("budgetAtCompletion must be a number greater than or equal to 0");
        }

        if (input.actualCost !== undefined && input.actualCost < 0) {
            throw new InvalidActivityInputError("actualCost must be a number greater than or equal to 0");
        }

        if (
            input.plannedProgressPercentage !== undefined &&
            (input.plannedProgressPercentage < 0 || input.plannedProgressPercentage > 100)
        ) {
            throw new InvalidActivityInputError("plannedProgressPercentage must be a number between 0 and 100");
        }

        if (
            input.actualProgressPercentage !== undefined &&
            (input.actualProgressPercentage < 0 || input.actualProgressPercentage > 100)
        ) {
            throw new InvalidActivityInputError("actualProgressPercentage must be a number between 0 and 100");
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
