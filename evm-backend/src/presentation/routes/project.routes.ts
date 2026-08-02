import { Router } from "express";
import { ProjectController } from "../controller/project.controller";

export function createProjectRouter(projectController: ProjectController): Router {
    const router = Router();

    router.post("/", projectController.create);
    router.get("/", projectController.listAll);
    router.get("/:id", projectController.getOne);
    router.put("/:id", projectController.update);
    router.delete("/:id", projectController.remove);

    return router;
}
