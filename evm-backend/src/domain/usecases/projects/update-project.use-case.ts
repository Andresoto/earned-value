import { Project } from "../../project/project.entity";
import { ProjectRepository, UpdateProjectData } from "../../repository/project.repository";
import { ProjectNotFoundError } from "../../errors/project-not-found.error";
import { InvalidProjectInputError } from "../../errors/invalid-project-input.error";

export class UpdateProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(id: string, input: UpdateProjectData): Promise<Project> {
        Project.assertValidId(id);

        const existingProject = await this.projectRepository.findById(id);
        if (!existingProject) {
            throw new ProjectNotFoundError(id);
        }

        const trimmedName = input.name?.trim();
        if (input.name !== undefined && !trimmedName) {
            throw new InvalidProjectInputError("Project name must not be empty");
        }

        return this.projectRepository.update(id, {
            ...(trimmedName !== undefined ? { name: trimmedName } : {}),
            ...(input.description !== undefined ? { description: input.description?.trim() || null } : {}),
        });
    }
}
