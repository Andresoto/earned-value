import request from "supertest";
import { Express } from "express";
import { buildTestApp } from "../support/build-test-app";
import { HttpStatus } from "../../src/presentation/http/http-status";

describe("Project routes", () => {
    let app: Express;

    beforeEach(() => {
        app = buildTestApp();
    });

    describe("POST /api/projects", () => {
        it("creates a project and returns 201 with the created resource", async () => {
            const response = await request(app)
                .post("/api/projects")
                .send({ name: "EVM Rollout", description: "Track earned value metrics" });

            expect(response.status).toBe(HttpStatus.CREATED);
            expect(response.body).toMatchObject({
                name: "EVM Rollout",
                description: "Track earned value metrics",
            });
            expect(response.body.id).toEqual(expect.any(String));
            expect(response.body.createdAt).toEqual(expect.any(String));
            expect(response.body.updatedAt).toEqual(expect.any(String));
        });

        it("returns 400 when name is missing", async () => {
            const response = await request(app).post("/api/projects").send({ description: "No name provided" });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });
    });

    describe("GET /api/projects", () => {
        it("returns an empty list when there are no projects", async () => {
            const response = await request(app).get("/api/projects");

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toEqual([]);
        });

        it("returns all created projects", async () => {
            await request(app).post("/api/projects").send({ name: "Project A" });
            await request(app).post("/api/projects").send({ name: "Project B" });

            const response = await request(app).get("/api/projects");

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toHaveLength(2);
        });
    });

    describe("GET /api/projects/:id", () => {
        it("returns the project when found", async () => {
            const createResponse = await request(app).post("/api/projects").send({ name: "Project A" });

            const response = await request(app).get(`/api/projects/${createResponse.body.id}`);

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toMatchObject({ id: createResponse.body.id, name: "Project A" });
        });

        it("returns 404 when the project does not exist", async () => {
            const response = await request(app).get("/api/projects/00000000-0000-0000-0000-000000000000");

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
            expect(response.body).toHaveProperty("message");
        });

        it("returns 400 when the id is not a valid uuid", async () => {
            const response = await request(app).get("/api/projects/non-existent-id");

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });
    });

    describe("PUT /api/projects/:id", () => {
        it("updates the project and returns 200 with the updated resource", async () => {
            const createResponse = await request(app).post("/api/projects").send({ name: "Project A" });

            const response = await request(app)
                .put(`/api/projects/${createResponse.body.id}`)
                .send({ name: "Project A Renamed" });

            expect(response.status).toBe(HttpStatus.OK);
            expect(response.body).toMatchObject({ id: createResponse.body.id, name: "Project A Renamed" });
        });

        it("returns 404 when updating a project that does not exist", async () => {
            const response = await request(app)
                .put("/api/projects/00000000-0000-0000-0000-000000000000")
                .send({ name: "Anything" });

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
        });

        it("returns 400 when the id is not a valid uuid", async () => {
            const response = await request(app).put("/api/projects/non-existent-id").send({ name: "Anything" });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
        });

        it("returns 400 instead of 500 when name has the wrong type", async () => {
            const createResponse = await request(app).post("/api/projects").send({ name: "Project A" });

            const response = await request(app).put(`/api/projects/${createResponse.body.id}`).send({ name: 123 });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });

        it("returns 400 instead of 500 when description has the wrong type", async () => {
            const createResponse = await request(app).post("/api/projects").send({ name: "Project A" });

            const response = await request(app)
                .put(`/api/projects/${createResponse.body.id}`)
                .send({ description: false });

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
            expect(response.body).toHaveProperty("message");
        });
    });

    describe("DELETE /api/projects/:id", () => {
        it("deletes the project and returns 204", async () => {
            const createResponse = await request(app).post("/api/projects").send({ name: "Project A" });

            const response = await request(app).delete(`/api/projects/${createResponse.body.id}`);

            expect(response.status).toBe(HttpStatus.NO_CONTENT);
            expect(response.body).toEqual({});

            const getResponse = await request(app).get(`/api/projects/${createResponse.body.id}`);
            expect(getResponse.status).toBe(HttpStatus.NOT_FOUND);
        });

        it("returns 404 when deleting a project that does not exist", async () => {
            const response = await request(app).delete("/api/projects/00000000-0000-0000-0000-000000000000");

            expect(response.status).toBe(HttpStatus.NOT_FOUND);
        });

        it("returns 400 when the id is not a valid uuid", async () => {
            const response = await request(app).delete("/api/projects/non-existent-id");

            expect(response.status).toBe(HttpStatus.BAD_REQUEST);
        });
    });
});

