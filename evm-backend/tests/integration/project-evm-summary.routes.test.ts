import request from "supertest";
import { Express } from "express";
import { buildTestApp } from "../support/build-test-app";
import { HttpStatus } from "../../src/presentation/http/http-status";

const NON_EXISTENT_ID = "00000000-0000-0000-0000-000000000000";

describe("GET /api/projects/:id/summary", () => {
    let app: Express;

    beforeEach(() => {
        app = buildTestApp();
    });

    it("returns the project, the consolidated summary and each activity's indicators", async () => {
        const projectResponse = await request(app).post("/api/projects").send({ name: "EVM Rollout" });
        const projectId = projectResponse.body.id as string;

        await request(app).post(`/api/projects/${projectId}/activities`).send({
            name: "Foundation pour",
            budgetAtCompletion: 10000,
            plannedProgressPercentage: 50,
            actualProgressPercentage: 40,
            actualCost: 4500,
        });
        await request(app).post(`/api/projects/${projectId}/activities`).send({
            name: "Framing",
            budgetAtCompletion: 5000,
            plannedProgressPercentage: 100,
            actualProgressPercentage: 100,
            actualCost: 5200,
        });

        const response = await request(app).get(`/api/projects/${projectId}/summary`);

        expect(response.status).toBe(HttpStatus.OK);
        expect(response.body.project).toMatchObject({ id: projectId, name: "EVM Rollout" });

        expect(response.body.projectSummary).toMatchObject({
            totalBAC: 15000,
            totalPV: 10000,
            totalEV: 9000,
            totalAC: 9700,
            totalCV: -700,
            totalSV: -1000,
            totalSPI: 0.9,
            cpiInterpretation: "Sobre presupuesto",
            spiInterpretation: "Atrasado",
        });

        expect(response.body.activitiesDetails).toHaveLength(2);
        expect(response.body.activitiesDetails[0]).toHaveProperty("activity");
        expect(response.body.activitiesDetails[0]).toHaveProperty("evm");
        expect(response.body.activitiesDetails[0].evm).toHaveProperty("cpiInterpretation");
        expect(response.body.activitiesDetails[0].evm).toHaveProperty("spiInterpretation");
    });

    it("returns a safe zeroed summary when the project has no activities", async () => {
        const projectResponse = await request(app).post("/api/projects").send({ name: "Empty project" });
        const projectId = projectResponse.body.id as string;

        const response = await request(app).get(`/api/projects/${projectId}/summary`);

        expect(response.status).toBe(HttpStatus.OK);
        expect(response.body.projectSummary).toMatchObject({
            totalBAC: 0,
            totalPV: 0,
            totalEV: 0,
            totalAC: 0,
            totalCV: 0,
            totalSV: 0,
            totalCPI: 1,
            totalSPI: 1,
            totalEAC: 0,
            totalVAC: 0,
            cpiInterpretation: "En presupuesto",
            spiInterpretation: "A tiempo",
        });
        expect(response.body.activitiesDetails).toEqual([]);
    });

    it("returns 404 when the project does not exist", async () => {
        const response = await request(app).get(`/api/projects/${NON_EXISTENT_ID}/summary`);

        expect(response.status).toBe(HttpStatus.NOT_FOUND);
        expect(response.body).toHaveProperty("message");
    });

    it("returns 400 when the id is not a valid uuid", async () => {
        const response = await request(app).get("/api/projects/non-existent-id/summary");

        expect(response.status).toBe(HttpStatus.BAD_REQUEST);
        expect(response.body).toHaveProperty("message");
    });
});
