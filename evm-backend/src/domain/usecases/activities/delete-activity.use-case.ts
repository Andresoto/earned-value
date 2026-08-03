import { Activity } from "../../activity/activity.entity";
import { ActivityRepository } from "../../repository/activity.repository";
import { ActivityNotFoundError } from "../../errors/activity-not-found.error";

export class DeleteActivityUseCase {
    constructor(private readonly activityRepository: ActivityRepository) {}

    async execute(id: string): Promise<void> {
        Activity.assertValidId(id);

        const existingActivity = await this.activityRepository.findById(id);
        if (!existingActivity) {
            throw new ActivityNotFoundError(id);
        }
        await this.activityRepository.delete(id);
    }
}
