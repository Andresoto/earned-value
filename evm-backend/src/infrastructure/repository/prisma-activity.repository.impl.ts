import { Activity as PrismaActivity, PrismaClient } from "@prisma/client";
import { Activity } from "../../domain/activity/activity.entity";
import { ActivityRepository, CreateActivityData, UpdateActivityData } from "../../domain/repository/activity.repository";

export class PrismaActivityRepository implements ActivityRepository {
    constructor(private readonly prismaClient: PrismaClient) {}

    async create(data: CreateActivityData): Promise<Activity> {
        const createdActivity = await this.prismaClient.activity.create({ data });
        return this.toDomainEntity(createdActivity);
    }

    async findById(id: string): Promise<Activity | null> {
        const foundActivity = await this.prismaClient.activity.findUnique({ where: { id } });
        return foundActivity ? this.toDomainEntity(foundActivity) : null;
    }

    async findAllByProjectId(projectId: string): Promise<Activity[]> {
        const activities = await this.prismaClient.activity.findMany({
            where: { projectId },
            orderBy: { createdAt: "desc" },
        });
        return activities.map((activity) => this.toDomainEntity(activity));
    }

    async update(id: string, data: UpdateActivityData): Promise<Activity> {
        const updatedActivity = await this.prismaClient.activity.update({ where: { id }, data });
        return this.toDomainEntity(updatedActivity);
    }

    async delete(id: string): Promise<void> {
        await this.prismaClient.activity.delete({ where: { id } });
    }

    // Prisma exposes Decimal columns as Decimal.js instances; the domain works with plain numbers.
    private toDomainEntity(prismaActivity: PrismaActivity): Activity {
        return Activity.reconstruct({
            id: prismaActivity.id,
            name: prismaActivity.name,
            budgetAtCompletion: Number(prismaActivity.budgetAtCompletion),
            plannedProgressPercentage: Number(prismaActivity.plannedProgressPercentage),
            actualProgressPercentage: Number(prismaActivity.actualProgressPercentage),
            actualCost: Number(prismaActivity.actualCost),
            projectId: prismaActivity.projectId,
            createdAt: prismaActivity.createdAt,
            updatedAt: prismaActivity.updatedAt,
        });
    }
}
