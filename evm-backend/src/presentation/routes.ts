import { Router } from "express";
import { ProjectController } from "./project/project.controller";
import { createProjectRouter } from "./project/project.routes";
import { ActivityController } from "./activity/activity.controller";
import { createActivityRouter, createProjectActivitiesRouter } from "./activity/activity.routes";

export function createApiRouter(projectController: ProjectController, activityController: ActivityController): Router {
    const router = Router();

    router.use("/projects", createProjectRouter(projectController));
    router.use("/activities", createActivityRouter(activityController));
    router.use("/projects/:projectId/activities", createProjectActivitiesRouter(activityController));

    return router;
}
