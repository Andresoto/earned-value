import { Request, Response } from "express";
import { CreateActivityUseCase } from "../../domain/usecases/activities/create-activity.use-case";
import { GetActivityUseCase } from "../../domain/usecases/activities/get-activity.use-case";
import { ListActivitiesByProjectUseCase } from "../../domain/usecases/activities/list-activities-by-project.use-case";
import { UpdateActivityUseCase } from "../../domain/usecases/activities/update-activity.use-case";
import { DeleteActivityUseCase } from "../../domain/usecases/activities/delete-activity.use-case";
import { HttpStatus } from "../http/http-status";
import { toActivityResponse } from "../mapper/activity.response.mapper";

export class ActivityController {
    constructor(
        private readonly createActivityUseCase: CreateActivityUseCase,
        private readonly getActivityUseCase: GetActivityUseCase,
        private readonly listActivitiesByProjectUseCase: ListActivitiesByProjectUseCase,
        private readonly updateActivityUseCase: UpdateActivityUseCase,
        private readonly deleteActivityUseCase: DeleteActivityUseCase,
    ) {}

    create = async (req: Request, res: Response): Promise<void> => {
        const activity = await this.createActivityUseCase.execute({
            ...req.body,
            projectId: req.params.projectId as string,
        });
        res.status(HttpStatus.CREATED).json(toActivityResponse(activity));
    };

    getOne = async (req: Request, res: Response): Promise<void> => {
        const activity = await this.getActivityUseCase.execute(req.params.id as string);
        res.status(HttpStatus.OK).json(toActivityResponse(activity));
    };

    listByProject = async (req: Request, res: Response): Promise<void> => {
        const activities = await this.listActivitiesByProjectUseCase.execute(req.params.projectId as string);
        res.status(HttpStatus.OK).json(activities.map(toActivityResponse));
    };

    update = async (req: Request, res: Response): Promise<void> => {
        const activity = await this.updateActivityUseCase.execute(req.params.id as string, req.body);
        res.status(HttpStatus.OK).json(toActivityResponse(activity));
    };

    remove = async (req: Request, res: Response): Promise<void> => {
        await this.deleteActivityUseCase.execute(req.params.id as string);
        res.status(HttpStatus.NO_CONTENT).send();
    };
}
