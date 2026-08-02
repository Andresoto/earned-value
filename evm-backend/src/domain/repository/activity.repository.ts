import { Activity } from "../activity/activity.entity";

export interface CreateActivityData {
    name: string;
    budgetAtCompletion: number;
    plannedProgressPercentage: number;
    actualProgressPercentage: number;
    actualCost: number;
    projectId: string;
}

export interface UpdateActivityData {
    name?: string;
    budgetAtCompletion?: number;
    plannedProgressPercentage?: number;
    actualProgressPercentage?: number;
    actualCost?: number;
}

// Dependency-inversion boundary between the domain and any persistence technology.
export interface ActivityRepository {
    create(data: CreateActivityData): Promise<Activity>;
    findById(id: string): Promise<Activity | null>;
    findAllByProjectId(projectId: string): Promise<Activity[]>;
    update(id: string, data: UpdateActivityData): Promise<Activity>;
    delete(id: string): Promise<void>;
}
