import express, { Express } from "express";
import { ProjectController } from "./project/project.controller";
import { ActivityController } from "./activity/activity.controller";
import { createApiRouter } from "./routes";
import { errorHandlerMiddleware } from "./middlewares/error-handler.middleware";

export function createExpressApp(projectController: ProjectController, activityController: ActivityController): Express {
    const app = express();

    app.use(express.json());

    // CORS middleware
    app.use((req, res, next) => {
        res.header("Access-Control-Allow-Origin", "http://localhost:4200");
        res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
        res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
        res.header("Access-Control-Allow-Credentials", "true");

        if (req.method === "OPTIONS") {
            return res.sendStatus(200);
        }

        next();
    });

    app.use("/api", createApiRouter(projectController, activityController));
    app.use(errorHandlerMiddleware);

    return app;
}
