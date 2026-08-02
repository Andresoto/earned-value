import { randomUUID } from "crypto";
import { Activity } from "../../src/domain/activity/activity.entity";
import { ActivityRepository, CreateActivityData, UpdateActivityData } from "../../src/domain/repository/activity.repository";

// Test double mirroring Prisma's throw-on-missing-record behavior for update/delete.
export class InMemoryActivityRepository implements ActivityRepository {
    private readonly activities = new Map<string, Activity>();

    async create(data: CreateActivityData): Promise<Activity> {
        const now = new Date();
        const activity = Activity.reconstruct({
            id: randomUUID(),
            name: data.name,
            budgetAtCompletion: data.budgetAtCompletion,
            plannedProgressPercentage: data.plannedProgressPercentage,
            actualProgressPercentage: data.actualProgressPercentage,
            actualCost: data.actualCost,
            projectId: data.projectId,
            createdAt: now,
            updatedAt: now,
        });
        this.activities.set(activity.id, activity);
        return activity;
    }

    async findById(id: string): Promise<Activity | null> {
        return this.activities.get(id) ?? null;
    }

    async findAllByProjectId(projectId: string): Promise<Activity[]> {
        return Array.from(this.activities.values()).filter((activity) => activity.projectId === projectId);
    }

    async update(id: string, data: UpdateActivityData): Promise<Activity> {
        const existingActivity = this.activities.get(id);
        if (!existingActivity) {
            throw new Error(`Activity with id "${id}" was not found`);
        }

        const updatedActivity = Activity.reconstruct({
            id: existingActivity.id,
            name: data.name ?? existingActivity.name,
            budgetAtCompletion: data.budgetAtCompletion ?? existingActivity.budgetAtCompletion,
            plannedProgressPercentage: data.plannedProgressPercentage ?? existingActivity.plannedProgressPercentage,
            actualProgressPercentage: data.actualProgressPercentage ?? existingActivity.actualProgressPercentage,
            actualCost: data.actualCost ?? existingActivity.actualCost,
            projectId: existingActivity.projectId,
            createdAt: existingActivity.createdAt,
            updatedAt: new Date(),
        });
        this.activities.set(id, updatedActivity);
        return updatedActivity;
    }

    async delete(id: string): Promise<void> {
        const existed = this.activities.delete(id);
        if (!existed) {
            throw new Error(`Activity with id "${id}" was not found`);
        }
    }
}
