import { Project } from "../../project/project.entity";
import { Activity } from "../../activity/activity.entity";
import { ProjectRepository } from "../../repository/project.repository";
import { ActivityRepository } from "../../repository/activity.repository";
import { ProjectNotFoundError } from "../../errors/project-not-found.error";
import {
    EvmCalculationResult,
    EvmCalculationService,
    PERCENTAGE_SCALE,
    ProjectConsolidatedEvmResult,
} from "../../services/evm-calculation.service";

export interface ActivityEvmDetail {
    activity: Activity;
    evm: EvmCalculationResult;
}

export interface ProjectEvmSummaryResult {
    project: Project;
    projectSummary: ProjectConsolidatedEvmResult;
    activitiesDetails: ActivityEvmDetail[];
}

export class GetProjectEvmSummaryUseCase {
    constructor(
        private readonly projectRepository: ProjectRepository,
        private readonly activityRepository: ActivityRepository,
    ) {}

    async execute(projectId: string): Promise<ProjectEvmSummaryResult> {
        Project.assertValidId(projectId);

        const project = await this.projectRepository.findById(projectId);
        if (!project) {
            throw new ProjectNotFoundError(projectId);
        }

        const activities = await this.activityRepository.findAllByProjectId(projectId);

        const activitiesDetails: ActivityEvmDetail[] = activities.map((activity) => ({
            activity,
            evm: EvmCalculationService.calculate({
                budgetAtCompletion: activity.budgetAtCompletion,
                plannedPercentage: activity.plannedProgressPercentage / PERCENTAGE_SCALE,
                actualPercentage: activity.actualProgressPercentage / PERCENTAGE_SCALE,
                actualCost: activity.actualCost,
            }),
        }));

        const projectSummary = EvmCalculationService.calculateProjectConsolidatedEvm(activities);

        return { project, projectSummary, activitiesDetails };
    }
}
