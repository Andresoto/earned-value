import { Express } from "express";
import { InMemoryProjectRepository } from "../fakes/in-memory-project.repository";
import { InMemoryActivityRepository } from "../fakes/in-memory-activity.repository";
import { CreateProjectUseCase } from "../../src/domain/usecases/projects/create-project.use-case";
import { GetProjectUseCase } from "../../src/domain/usecases/projects/get-project.use-case";
import { ListProjectsUseCase } from "../../src/domain/usecases/projects/list-projects.use-case";
import { UpdateProjectUseCase } from "../../src/domain/usecases/projects/update-project.use-case";
import { DeleteProjectUseCase } from "../../src/domain/usecases/projects/delete-project.use-case";
import { GetProjectEvmSummaryUseCase } from "../../src/domain/usecases/projects/get-project-evm-summary.use-case";
import { CreateActivityUseCase } from "../../src/domain/usecases/activities/create-activity.use-case";
import { GetActivityUseCase } from "../../src/domain/usecases/activities/get-activity.use-case";
import { ListActivitiesByProjectUseCase } from "../../src/domain/usecases/activities/list-activities-by-project.use-case";
import { UpdateActivityUseCase } from "../../src/domain/usecases/activities/update-activity.use-case";
import { DeleteActivityUseCase } from "../../src/domain/usecases/activities/delete-activity.use-case";
import { ProjectController } from "../../src/presentation/project/project.controller";
import { ActivityController } from "../../src/presentation/activity/activity.controller";
import { createExpressApp } from "../../src/presentation/express-app";

export function buildTestApp(): Express {
    const projectRepository = new InMemoryProjectRepository();
    const activityRepository = new InMemoryActivityRepository();

    const projectController = new ProjectController(
        new CreateProjectUseCase(projectRepository),
        new GetProjectUseCase(projectRepository),
        new ListProjectsUseCase(projectRepository),
        new UpdateProjectUseCase(projectRepository),
        new DeleteProjectUseCase(projectRepository),
        new GetProjectEvmSummaryUseCase(projectRepository, activityRepository),
    );

    const activityController = new ActivityController(
        new CreateActivityUseCase(activityRepository, projectRepository),
        new GetActivityUseCase(activityRepository),
        new ListActivitiesByProjectUseCase(activityRepository, projectRepository),
        new UpdateActivityUseCase(activityRepository),
        new DeleteActivityUseCase(activityRepository),
    );

    return createExpressApp(projectController, activityController);
}
