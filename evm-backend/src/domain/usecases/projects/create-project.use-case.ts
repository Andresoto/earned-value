import { Project, CreateProjectInput } from "../../project/project.entity";
import { ProjectRepository } from "../../repository/project.repository";

export class CreateProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(input: CreateProjectInput): Promise<Project> {
        const validatedData = Project.create(input);
        return this.projectRepository.create(validatedData);
    }
}
