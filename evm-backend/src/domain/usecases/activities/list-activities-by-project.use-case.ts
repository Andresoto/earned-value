import { Activity } from "../../activity/activity.entity";
import { Project } from "../../project/project.entity";
import { ActivityRepository } from "../../repository/activity.repository";
import { ProjectRepository } from "../../repository/project.repository";
import { ProjectNotFoundError } from "../../errors/project-not-found.error";

export class ListActivitiesByProjectUseCase {
    constructor(
        private readonly activityRepository: ActivityRepository,
        private readonly projectRepository: ProjectRepository,
    ) {}

    async execute(projectId: string): Promise<Activity[]> {
        Project.assertValidId(projectId);

        const project = await this.projectRepository.findById(projectId);
        if (!project) {
            throw new ProjectNotFoundError(projectId);
        }

        return this.activityRepository.findAllByProjectId(projectId);
    }
}
