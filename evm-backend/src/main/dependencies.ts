import { prismaClient } from "../infrastructure/persistence/prisma-client";
import { PrismaProjectRepository } from "../infrastructure/repository/prisma-project.repository.impl";
import { PrismaActivityRepository } from "../infrastructure/repository/prisma-activity.repository.impl";
import { CreateProjectUseCase } from "../domain/usecases/projects/create-project.use-case";
import { GetProjectUseCase } from "../domain/usecases/projects/get-project.use-case";
import { ListProjectsUseCase } from "../domain/usecases/projects/list-projects.use-case";
import { UpdateProjectUseCase } from "../domain/usecases/projects/update-project.use-case";
import { DeleteProjectUseCase } from "../domain/usecases/projects/delete-project.use-case";
import { GetProjectEvmSummaryUseCase } from "../domain/usecases/projects/get-project-evm-summary.use-case";
import { CreateActivityUseCase } from "../domain/usecases/activities/create-activity.use-case";
import { GetActivityUseCase } from "../domain/usecases/activities/get-activity.use-case";
import { ListActivitiesByProjectUseCase } from "../domain/usecases/activities/list-activities-by-project.use-case";
import { UpdateActivityUseCase } from "../domain/usecases/activities/update-activity.use-case";
import { DeleteActivityUseCase } from "../domain/usecases/activities/delete-activity.use-case";
import { ProjectController } from "../presentation/project/project.controller";
import { ActivityController } from "../presentation/activity/activity.controller";

// Composition root: wires infrastructure implementations into use cases and controllers.
const projectRepository = new PrismaProjectRepository(prismaClient);
const activityRepository = new PrismaActivityRepository(prismaClient);

export const projectController = new ProjectController(
    new CreateProjectUseCase(projectRepository),
    new GetProjectUseCase(projectRepository),
    new ListProjectsUseCase(projectRepository),
    new UpdateProjectUseCase(projectRepository),
    new DeleteProjectUseCase(projectRepository),
    new GetProjectEvmSummaryUseCase(projectRepository, activityRepository),
);

export const activityController = new ActivityController(
    new CreateActivityUseCase(activityRepository, projectRepository),
    new GetActivityUseCase(activityRepository),
    new ListActivitiesByProjectUseCase(activityRepository, projectRepository),
    new UpdateActivityUseCase(activityRepository),
    new DeleteActivityUseCase(activityRepository),
);
