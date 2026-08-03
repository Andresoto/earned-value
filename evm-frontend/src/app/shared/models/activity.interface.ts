export interface Activity {
  id: string;
  projectId: string;
  name: string;
  budgetAtCompletion: number;
  plannedProgressPercentage: number;
  actualProgressPercentage: number;
  actualCost: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateActivityDto {
  name: string;
  budgetAtCompletion: number;
  plannedProgressPercentage: number;
  actualProgressPercentage: number;
  actualCost: number;
}

export interface UpdateActivityDto {
  name?: string;
  budgetAtCompletion?: number;
  plannedProgressPercentage?: number;
  actualProgressPercentage?: number;
  actualCost?: number;
}
