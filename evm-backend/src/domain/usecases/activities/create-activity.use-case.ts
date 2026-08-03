import { Activity, CreateActivityInput } from "../../activity/activity.entity";
import { ActivityRepository } from "../../repository/activity.repository";
import { ProjectRepository } from "../../repository/project.repository";
import { ProjectNotFoundError } from "../../errors/project-not-found.error";

export class CreateActivityUseCase {
    constructor(
        private readonly activityRepository: ActivityRepository,
        private readonly projectRepository: ProjectRepository,
    ) {}

    async execute(input: CreateActivityInput): Promise<Activity> {
        const validatedData = Activity.create(input);

        const project = await this.projectRepository.findById(validatedData.projectId);
        if (!project) {
            throw new ProjectNotFoundError(validatedData.projectId);
        }

        return this.activityRepository.create(validatedData);
    }
}
