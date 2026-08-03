import { randomUUID } from "crypto";
import { Project } from "../../src/domain/project/project.entity";
import { CreateProjectData, ProjectRepository, UpdateProjectData } from "../../src/domain/repository/project.repository";

// Test double mirroring Prisma's throw-on-missing-record behavior for update/delete.
export class InMemoryProjectRepository implements ProjectRepository {
    private readonly projects = new Map<string, Project>();

    async create(data: CreateProjectData): Promise<Project> {
        const now = new Date();
        const project = Project.reconstruct({
            id: randomUUID(),
            name: data.name,
            description: data.description,
            createdAt: now,
            updatedAt: now,
        });
        this.projects.set(project.id, project);
        return project;
    }

    async findById(id: string): Promise<Project | null> {
        return this.projects.get(id) ?? null;
    }

    async findAll(): Promise<Project[]> {
        return Array.from(this.projects.values());
    }

    async update(id: string, data: UpdateProjectData): Promise<Project> {
        const existingProject = this.projects.get(id);
        if (!existingProject) {
            throw new Error(`Project with id "${id}" was not found`);
        }

        const updatedProject = Project.reconstruct({
            id: existingProject.id,
            name: data.name ?? existingProject.name,
            description: data.description !== undefined ? data.description : existingProject.description,
            createdAt: existingProject.createdAt,
            updatedAt: new Date(),
        });
        this.projects.set(id, updatedProject);
        return updatedProject;
    }

    async delete(id: string): Promise<void> {
        const existed = this.projects.delete(id);
        if (!existed) {
            throw new Error(`Project with id "${id}" was not found`);
        }
    }
}
