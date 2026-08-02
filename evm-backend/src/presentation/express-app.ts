import express, { Express } from "express";
import { ProjectController } from "./controller/project.controller";
import { createProjectRouter } from "./routes/project.routes";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";

export function createExpressApp(projectController: ProjectController): Express {
    const app = express();

    app.use(express.json());
    app.use("/api/projects", createProjectRouter(projectController));
    app.use(errorHandlerMiddleware);

    return app;
}
