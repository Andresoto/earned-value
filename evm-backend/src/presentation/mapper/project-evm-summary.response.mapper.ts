import { EvmCalculationResult, ProjectConsolidatedEvmResult } from "../../domain/services/evm-calculation.service";
import { ProjectEvmSummaryResult } from "../../domain/usecases/projects/get-project-evm-summary.use-case";
import { ProjectResponse, toProjectResponse } from "./project.response.mapper";
import { ActivityResponse, toActivityResponse } from "./activity.response.mapper";

export interface ActivityEvmDetailResponse {
    activity: ActivityResponse;
    evm: EvmCalculationResult;
}

export interface ProjectEvmSummaryResponse {
    project: ProjectResponse;
    projectSummary: ProjectConsolidatedEvmResult;
    activitiesDetails: ActivityEvmDetailResponse[];
}

export function toProjectEvmSummaryResponse(result: ProjectEvmSummaryResult): ProjectEvmSummaryResponse {
    return {
        project: toProjectResponse(result.project),
        projectSummary: result.projectSummary,
        activitiesDetails: result.activitiesDetails.map(({ activity, evm }) => ({
            activity: toActivityResponse(activity),
            evm,
        })),
    };
}
