import { NextFunction, Request, Response } from "express";
import { ProjectNotFoundError } from "../../domain/errors/project-not-found.error";
import { InvalidProjectInputError } from "../../domain/errors/invalid-project-input.error";
import { ActivityNotFoundError } from "../../domain/errors/activity-not-found.error";
import { InvalidActivityInputError } from "../../domain/errors/invalid-activity-input.error";
import { HttpStatus } from "../http/http-status";

// Maps domain errors to HTTP responses; must keep the 4-argument signature for Express to recognize it as error middleware.
export function errorHandlerMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
    if (err instanceof ProjectNotFoundError || err instanceof ActivityNotFoundError) {
        res.status(HttpStatus.NOT_FOUND).json({ message: err.message });
        return;
    }

    if (err instanceof InvalidProjectInputError || err instanceof InvalidActivityInputError) {
        res.status(HttpStatus.BAD_REQUEST).json({ message: err.message });
        return;
    }

    console.error(err);
    res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: "Internal server error" });
}
