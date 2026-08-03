import { Project, assertValidDescription, assertValidName } from "../../project/project.entity";
import { ProjectRepository, UpdateProjectData } from "../../repository/project.repository";
import { ProjectNotFoundError } from "../../errors/project-not-found.error";

export class UpdateProjectUseCase {
    constructor(private readonly projectRepository: ProjectRepository) {}

    async execute(id: string, input: UpdateProjectData): Promise<Project> {
        Project.assertValidId(id);

        const existingProject = await this.projectRepository.findById(id);
        if (!existingProject) {
            throw new ProjectNotFoundError(id);
        }

        const trimmedName = input.name !== undefined ? assertValidName(input.name) : undefined;
        const trimmedDescription = input.description !== undefined ? assertValidDescription(input.description) : undefined;

        return this.projectRepository.update(id, {
            ...(trimmedName !== undefined ? { name: trimmedName } : {}),
            ...(trimmedDescription !== undefined ? { description: trimmedDescription } : {}),
        });
    }
}
