import { ProjectRepository } from "../repository/project.repository";
import { ProjectNotFoundError } from "../errors/project-not-found.error";

export class DeleteProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(id: string): Promise<void> {
        const existingProject = await this.projectRepository.findById(id);
        if (!existingProject) {
            throw new ProjectNotFoundError(id);
        }
        await this.projectRepository.delete(id);
    }
}
