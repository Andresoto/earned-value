import { Request, Response } from "express";
import { CreateProjectUseCase } from "../../domain/usecases/projects/create-project.use-case";
import { GetProjectUseCase } from "../../domain/usecases/projects/get-project.use-case";
import { ListProjectsUseCase } from "../../domain/usecases/projects/list-projects.use-case";
import { UpdateProjectUseCase } from "../../domain/usecases/projects/update-project.use-case";
import { DeleteProjectUseCase } from "../../domain/usecases/projects/delete-project.use-case";
import { GetProjectEvmSummaryUseCase } from "../../domain/usecases/projects/get-project-evm-summary.use-case";
import { HttpStatus } from "../http/http-status";
import { toProjectResponse } from "../mapper/project.response.mapper";
import { toProjectEvmSummaryResponse } from "../mapper/project-evm-summary.response.mapper";

export class ProjectController {
    constructor(
        private readonly createProjectUseCase: CreateProjectUseCase,
        private readonly getProjectUseCase: GetProjectUseCase,
        private readonly listProjectsUseCase: ListProjectsUseCase,
        private readonly updateProjectUseCase: UpdateProjectUseCase,
        private readonly deleteProjectUseCase: DeleteProjectUseCase,
        private readonly getProjectEvmSummaryUseCase: GetProjectEvmSummaryUseCase,
    ) {}

    create = async (req: Request, res: Response): Promise<void> => {
        const project = await this.createProjectUseCase.execute(req.body);
        res.status(HttpStatus.CREATED).json(toProjectResponse(project));
    };

    getOne = async (req: Request, res: Response): Promise<void> => {
        const project = await this.getProjectUseCase.execute(req.params.id as string);
        res.status(HttpStatus.OK).json(toProjectResponse(project));
    };

    listAll = async (_req: Request, res: Response): Promise<void> => {
        const projects = await this.listProjectsUseCase.execute();
        res.status(HttpStatus.OK).json(projects.map(toProjectResponse));
    };

    update = async (req: Request, res: Response): Promise<void> => {
        const project = await this.updateProjectUseCase.execute(req.params.id as string, req.body);
        res.status(HttpStatus.OK).json(toProjectResponse(project));
    };

    remove = async (req: Request, res: Response): Promise<void> => {
        await this.deleteProjectUseCase.execute(req.params.id as string);
        res.status(HttpStatus.NO_CONTENT).send();
    };

    getSummary = async (req: Request, res: Response): Promise<void> => {
        const summary = await this.getProjectEvmSummaryUseCase.execute(req.params.id as string);
        res.status(HttpStatus.OK).json(toProjectEvmSummaryResponse(summary));
    };
}
