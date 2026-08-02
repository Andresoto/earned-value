import { Activity } from "../../domain/activity/activity.entity";

export interface ActivityResponse {
    id: string;
    name: string;
    budgetAtCompletion: number;
    plannedProgressPercentage: number;
    actualProgressPercentage: number;
    actualCost: number;
    projectId: string;
    createdAt: string;
    updatedAt: string;
}

export function toActivityResponse(activity: Activity): ActivityResponse {
    return {
        id: activity.id,
        name: activity.name,
        budgetAtCompletion: activity.budgetAtCompletion,
        plannedProgressPercentage: activity.plannedProgressPercentage,
        actualProgressPercentage: activity.actualProgressPercentage,
        actualCost: activity.actualCost,
        projectId: activity.projectId,
        createdAt: activity.createdAt.toISOString(),
        updatedAt: activity.updatedAt.toISOString(),
    };
}
