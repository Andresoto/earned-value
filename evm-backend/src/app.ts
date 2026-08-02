import { envs } from "./config";
import { prismaClient } from "./infrastructure/persistence/prisma-client";
import { PrismaProjectRepository } from "./infrastructure/repository/prisma-project.repository.impl";
import { CreateProjectUseCase } from "./domain/usecases/create-project.use-case";
import { GetProjectUseCase } from "./domain/usecases/get-project.use-case";
import { ListProjectsUseCase } from "./domain/usecases/list-projects.use-case";
import { UpdateProjectUseCase } from "./domain/usecases/update-project.use-case";
import { DeleteProjectUseCase } from "./domain/usecases/delete-project.use-case";
import { ProjectController } from "./presentation/controller/project.controller";
import { createExpressApp } from "./presentation/express-app";

const projectRepository = new PrismaProjectRepository(prismaClient);

const projectController = new ProjectController(
    new CreateProjectUseCase(projectRepository),
    new GetProjectUseCase(projectRepository),
    new ListProjectsUseCase(projectRepository),
    new UpdateProjectUseCase(projectRepository),
    new DeleteProjectUseCase(projectRepository),
);

const app = createExpressApp(projectController);

app.listen(envs.PORT, () => {
    console.log(`Server running on port ${envs.PORT}`);
});
