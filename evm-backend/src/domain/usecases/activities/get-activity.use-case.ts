import { Activity } from "../../activity/activity.entity";
import { ActivityRepository } from "../../repository/activity.repository";
import { ActivityNotFoundError } from "../../errors/activity-not-found.error";

export class GetActivityUseCase {
    constructor(private readonly activityRepository: ActivityRepository) {}

    async execute(id: string): Promise<Activity> {
        Activity.assertValidId(id);

        const activity = await this.activityRepository.findById(id);
        if (!activity) {
            throw new ActivityNotFoundError(id);
        }
        return activity;
    }
}
