import request from "supertest";
import { Express } from "express";
import { buildTestApp } from "../support/build-test-app";
import { HttpStatus } from "../../src/presentation/http/http-status";

const NON_EXISTENT_ID = "00000000-0000-0000-0000-000000000000";

const validActivityPayload = {
    name: "Foundation pour",
    budgetAtCompletion: 10000,
    plannedProgressPercentage: 50,
    actualProgressPercentage: 40,
    actualCost: 4500,
};

async function createProject(app: Express): Promise<string> {
    const response = await request(app).post("/api/projects").send({ name: "EVM Rollout" });
    return response.body.id as string;
}

describe("Activity routes", () => {
    let app: Express;

    beforeEach(() => {
        app = buildTestApp();
    });

    describe("POST /api/projects/:projectId/activities", () => {
        it("creates an activity associated to the project and returns 201", async () => {
            const projectId = await createProject(app);

            const response = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send(validActivityPayload);

            expect(response.status).toBe(HttpStatus.CREATED);
            expect(response.body).toMatchObject({ ...validActivityPayload, projectId });
            expect(response.body.id).toEqual(expect.any(String));
            expect(response.body.createdAt).toEqual(expect.any(String));
            expect(response.body.updatedAt).toEqual(expect.any(String));
        });

        it("returns 404 when the project does not exist", async () => {
            const response = await request(app)
                .post(`/api/projects/${NON_EXISTENT_ID}/activities`)
                .send(validActivityPayload);

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
            expect(response.body).toHaveProperty("message");
        });

        it("returns 400 when name is missing", async () => {
            const projectId = await createProject(app);

            const response = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send({ ...validActivityPayload, name: "" });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });

        it("returns 400 when budgetAtCompletion is negative", async () => {
            const projectId = await createProject(app);

            const response = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send({ ...validActivityPayload, budgetAtCompletion: -1 });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });

        it("returns 400 when actualProgressPercentage is out of range", async () => {
            const projectId = await createProject(app);

            const response = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send({ ...validActivityPayload, actualProgressPercentage: 150 });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });
    });

    describe("GET /api/projects/:projectId/activities", () => {
        it("returns an empty list when the project has no activities", async () => {
            const projectId = await createProject(app);

            const response = await request(app).get(`/api/projects/${projectId}/activities`);

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toEqual([]);
        });

        it("returns the activities created for the project", async () => {
            const projectId = await createProject(app);
            await request(app).post(`/api/projects/${projectId}/activities`).send(validActivityPayload);

            const response = await request(app).get(`/api/projects/${projectId}/activities`);

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toHaveLength(1);
            expect(response.body[0]).toMatchObject({ ...validActivityPayload, projectId });
        });

        it("returns 404 when the project does not exist", async () => {
            const response = await request(app).get(`/api/projects/${NON_EXISTENT_ID}/activities`);

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
            expect(response.body).toHaveProperty("message");
        });
    });

    describe("GET /api/activities/:id", () => {
        it("returns the activity when found", async () => {
            const projectId = await createProject(app);
            const createResponse = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send(validActivityPayload);

            const response = await request(app).get(`/api/activities/${createResponse.body.id}`);

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toMatchObject({ id: createResponse.body.id, name: validActivityPayload.name });
        });

        it("returns 404 when the activity does not exist", async () => {
            const response = await request(app).get(`/api/activities/${NON_EXISTENT_ID}`);

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
            expect(response.body).toHaveProperty("message");
        });

        it("returns 400 when the id is not a valid uuid", async () => {
            const response = await request(app).get("/api/activities/non-existent-id");

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });
    });

    describe("PUT /api/activities/:id", () => {
        it("updates the activity and returns 200 with the updated resource", async () => {
            const projectId = await createProject(app);
            const createResponse = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send(validActivityPayload);

            const response = await request(app)
                .put(`/api/activities/${createResponse.body.id}`)
                .send({ actualProgressPercentage: 75, actualCost: 8000 });

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toMatchObject({
                id: createResponse.body.id,
                actualProgressPercentage: 75,
                actualCost: 8000,
            });
        });

        it("returns 404 when updating an activity that does not exist", async () => {
            const response = await request(app)
                .put(`/api/activities/${NON_EXISTENT_ID}`)
                .send({ actualCost: 100 });

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
        });

        it("returns 400 when a numeric field is invalid", async () => {
            const projectId = await createProject(app);
            const createResponse = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send(validActivityPayload);

            const response = await request(app)
                .put(`/api/activities/${createResponse.body.id}`)
                .send({ plannedProgressPercentage: -10 });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
        });

        it("returns 400 instead of 500 when name has the wrong type", async () => {
            const projectId = await createProject(app);
            const createResponse = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send(validActivityPayload);

            const response = await request(app).put(`/api/activities/${createResponse.body.id}`).send({ name: true });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });

        it("returns 400 instead of 500 when a numeric field has the wrong type", async () => {
            const projectId = await createProject(app);
            const createResponse = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send(validActivityPayload);

            const response = await request(app)
                .put(`/api/activities/${createResponse.body.id}`)
                .send({ actualCost: "not-a-number" });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });
    });

    describe("DELETE /api/activities/:id", () => {
        it("deletes the activity and returns 204", async () => {
            const projectId = await createProject(app);
            const createResponse = await request(app)
                .post(`/api/projects/${projectId}/activities`)
                .send(validActivityPayload);

            const response = await request(app).delete(`/api/activities/${createResponse.body.id}`);

            expect(response.status).toBe(HttpStatus.NO_CONTENT);
            expect(response.body).toEqual({});

            const getResponse = await request(app).get(`/api/activities/${createResponse.body.id}`);
            expect(getResponse.status).toBe(HttpStatus.NOT_FOUND);
        });

        it("returns 404 when deleting an activity that does not exist", async () => {
            const response = await request(app).delete(`/api/activities/${NON_EXISTENT_ID}`);

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
        });
    });
});
