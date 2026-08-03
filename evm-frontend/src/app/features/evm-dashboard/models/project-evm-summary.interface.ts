import { Project } from '../../../shared/models/project.interface';
import { Activity } from '../../../shared/models/activity.interface';

export type CpiInterpretation = 'Bajo presupuesto' | 'Sobre presupuesto' | 'En presupuesto';
export type SpiInterpretation = 'Adelantado' | 'Atrasado' | 'A tiempo';

export interface EvmCalculationResult {
  pv: number;
  ev: number;
  cv: number;
  sv: number;
  cpi: number;
  spi: number;
  eac: number;
  vac: number;
  cpiInterpretation: CpiInterpretation;
  spiInterpretation: SpiInterpretation;
}

export interface ProjectConsolidatedEvmResult {
  totalBAC: number;
  totalPV: number;
  totalEV: number;
  totalAC: number;
  totalCV: number;
  totalSV: number;
  totalCPI: number;
  totalSPI: number;
  totalEAC: number;
  totalVAC: number;
  cpiInterpretation: CpiInterpretation;
  spiInterpretation: SpiInterpretation;
}

export interface ActivityEvmDetail {
  activity: Activity;
  evm: EvmCalculationResult;
}

export interface ProjectEvmSummaryResponse {
  project: Project;
  projectSummary: ProjectConsolidatedEvmResult;
  activitiesDetails: ActivityEvmDetail[];
}
