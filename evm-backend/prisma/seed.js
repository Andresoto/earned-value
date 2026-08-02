import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
    await prisma.activity.deleteMany();
    await prisma.project.deleteMany();
    await prisma.project.create({
        data: {
            name: "Website Redesign",
            description: "Redesign of the corporate website and migration to the new stack",
            activities: {
                create: [
                    {
                        name: "Requirements Gathering",
                        budgetAtCompletion: 5000,
                        plannedProgressPercentage: 100,
                        actualProgressPercentage: 100,
                        actualCost: 4800,
                    },
                    {
                        name: "UI/UX Design",
                        budgetAtCompletion: 8000,
                        plannedProgressPercentage: 80,
                        actualProgressPercentage: 60,
                        actualCost: 5200,
                    },
                    {
                        name: "Frontend Development",
                        budgetAtCompletion: 15000,
                        plannedProgressPercentage: 40,
                        actualProgressPercentage: 25,
                        actualCost: 4000,
                    },
                ],
            },
        },
    });
}
main()
    .catch((error) => {
    console.error(error);
    process.exitCode = 1;
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map