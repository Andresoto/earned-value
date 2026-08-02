import { PrismaClient } from "@prisma/client";

// Single shared Prisma connection pool for the whole process.
export const prismaClient = new PrismaClient();
