import { Project as PrismaProject, PrismaClient } from "@prisma/client";
import { Project } from "../../domain/project/project.entity";
import { CreateProjectData, ProjectRepository, UpdateProjectData } from "../../domain/repository/project.repository";

export class PrismaProjectRepository implements ProjectRepository {
    constructor(private readonly prismaClient: PrismaClient) {}

    async create(data: CreateProjectData): Promise<Project> {
        const createdProject = await this.prismaClient.project.create({ data });
        return this.toDomainEntity(createdProject);
    }

    async findById(id: string): Promise<Project | null> {
        const foundProject = await this.prismaClient.project.findUnique({ where: { id } });
        return foundProject ? this.toDomainEntity(foundProject) : null;
    }

    async findAll(): Promise<Project[]> {
        const projects = await this.prismaClient.project.findMany({ orderBy: { createdAt: "desc" } });
        return projects.map((project) => this.toDomainEntity(project));
    }

    async update(id: string, data: UpdateProjectData): Promise<Project> {
        const updatedProject = await this.prismaClient.project.update({ where: { id }, data });
        return this.toDomainEntity(updatedProject);
    }

    async delete(id: string): Promise<void> {
        await this.prismaClient.project.delete({ where: { id } });
    }

    private toDomainEntity(prismaProject: PrismaProject): Project {
        return Project.reconstruct({
            id: prismaProject.id,
            name: prismaProject.name,
            description: prismaProject.description,
            createdAt: prismaProject.createdAt,
            updatedAt: prismaProject.updatedAt,
        });
    }
}
