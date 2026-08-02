import { prismaClient } from "../infrastructure/persistence/prisma-client";
import { PrismaProjectRepository } from "../infrastructure/repository/prisma-project.repository.impl";
import { CreateProjectUseCase } from "../domain/usecases/create-project.use-case";
import { GetProjectUseCase } from "../domain/usecases/get-project.use-case";
import { ListProjectsUseCase } from "../domain/usecases/list-projects.use-case";
import { UpdateProjectUseCase } from "../domain/usecases/update-project.use-case";
import { DeleteProjectUseCase } from "../domain/usecases/delete-project.use-case";
import { ProjectController } from "../presentation/project/project.controller";

// Composition root: wires infrastructure implementations into use cases and controllers.
const projectRepository = new PrismaProjectRepository(prismaClient);

export const projectController = new ProjectController(
    new CreateProjectUseCase(projectRepository),
    new GetProjectUseCase(projectRepository),
    new ListProjectsUseCase(projectRepository),
    new UpdateProjectUseCase(projectRepository),
    new DeleteProjectUseCase(projectRepository),
);
