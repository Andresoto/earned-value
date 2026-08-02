import { Router } from "express";
import { ProjectController } from "./project/project.controller";
import { createProjectRouter } from "./project/project.routes";

export function createApiRouter(projectController: ProjectController): Router {
    const router = Router();

    router.use("/projects", createProjectRouter(projectController));

    return router;
}
