import { Project } from "../../project/project.entity";
import { ProjectRepository } from "../../repository/project.repository";

export class ListProjectsUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(): Promise<Project[]> {
        return this.projectRepository.findAll();
    }
}
