import { Project } from "../../project/project.entity";
import { ProjectRepository } from "../../repository/project.repository";
import { ProjectNotFoundError } from "../../errors/project-not-found.error";

export class GetProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(id: string): Promise<Project> {
        Project.assertValidId(id);

        const project = await this.projectRepository.findById(id);
        if (!project) {
            throw new ProjectNotFoundError(id);
        }
        return project;
    }
}
