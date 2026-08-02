import express, { Express } from "express";
import { ProjectController } from "./project/project.controller";
import { ActivityController } from "./activity/activity.controller";
import { createApiRouter } from "./routes";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";

export function createExpressApp(projectController: ProjectController, activityController: ActivityController): Express {
    const app = express();

    app.use(express.json());
    app.use("/api", createApiRouter(projectController, activityController));
    app.use(errorHandlerMiddleware);

    return app;
}
