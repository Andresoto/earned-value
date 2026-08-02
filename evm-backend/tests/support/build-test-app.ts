import { Express } from "express";
import { InMemoryProjectRepository } from "../fakes/in-memory-project.repository";
import { CreateProjectUseCase } from "../../src/domain/usecases/create-project.use-case";
import { GetProjectUseCase } from "../../src/domain/usecases/get-project.use-case";
import { ListProjectsUseCase } from "../../src/domain/usecases/list-projects.use-case";
import { UpdateProjectUseCase } from "../../src/domain/usecases/update-project.use-case";
import { DeleteProjectUseCase } from "../../src/domain/usecases/delete-project.use-case";
import { ProjectController } from "../../src/presentation/controller/project.controller";
import { createExpressApp } from "../../src/presentation/express-app";

export function buildTestApp(): Express {
    const projectRepository = new InMemoryProjectRepository();

    const projectController = new ProjectController(
        new CreateProjectUseCase(projectRepository),
        new GetProjectUseCase(projectRepository),
        new ListProjectsUseCase(projectRepository),
        new UpdateProjectUseCase(projectRepository),
        new DeleteProjectUseCase(projectRepository),
    );

    return createExpressApp(projectController);
}
