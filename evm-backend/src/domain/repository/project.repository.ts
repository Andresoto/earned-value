import { Project } from "../project/project.entity";

export interface CreateProjectData {
    name: string;
    description: string | null;
}

export interface UpdateProjectData {
    name?: string;
    description?: string | null;
}

// Dependency-inversion boundary between the domain and any persistence technology.
export interface ProjectRepository {
    create(data: CreateProjectData): Promise<Project>;
    findById(id: string): Promise<Project | null>;
    findAll(): Promise<Project[]>;
    update(id: string, data: UpdateProjectData): Promise<Project>;
    delete(id: string): Promise<void>;
}
