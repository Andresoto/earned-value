import { Router } from "express";
import { ActivityController } from "./activity.controller";

// Routes for a single activity resource, addressed by its own id.
export function createActivityRouter(activityController: ActivityController): Router {
    const router = Router();

    router.get("/:id", activityController.getOne);
    router.put("/:id", activityController.update);
    router.delete("/:id", activityController.remove);

    return router;
}

// Routes nested under a project, mounted at /projects/:projectId/activities.
export function createProjectActivitiesRouter(activityController: ActivityController): Router {
    const router = Router({ mergeParams: true });

    router.post("/", activityController.create);
    router.get("/", activityController.listByProject);

    return router;
}
