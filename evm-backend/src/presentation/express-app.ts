import express, { Express } from "express";
import { ProjectController } from "./project/project.controller";
import { createApiRouter } from "./routes";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";

export function createExpressApp(projectController: ProjectController): Express {
    const app = express();

    app.use(express.json());
    app.use("/api", createApiRouter(projectController));
    app.use(errorHandlerMiddleware);

    return app;
}
