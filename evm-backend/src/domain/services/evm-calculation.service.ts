import { Activity } from "../activity/activity.entity";

export interface EvmCalculationInput {
    budgetAtCompletion: number;
    plannedPercentage: number;
    actualPercentage: number;
    actualCost: number;
}

export type CpiInterpretation = "Bajo presupuesto" | "Sobre presupuesto" | "En presupuesto";
export type SpiInterpretation = "Adelantado" | "Atrasado" | "A tiempo";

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

// A ratio of 1 means "on track"; used as the safe fallback whenever a performance index would otherwise divide by zero.
const PERFECT_EFFICIENCY_RATIO = 1;

// Activity progress percentages are stored as 0-100; EVM formulas need the 0-1 fraction.
export const PERCENTAGE_SCALE = 100;

// Pure Earned Value Management (EVM) math: no framework, persistence, or transport concerns.
export class EvmCalculationService {
    /**
     * Calculates the core EVM indicators (PV, EV, CV, SV, CPI, SPI, EAC, VAC) for a single activity or project.
     * `plannedPercentage` and `actualPercentage` are expected as decimals (e.g. 0.5 for 50%).
     */
    static calculate(input: EvmCalculationInput): EvmCalculationResult {
        const { budgetAtCompletion, plannedPercentage, actualPercentage, actualCost } = input;

        const pv = plannedPercentage * budgetAtCompletion;
        const ev = actualPercentage * budgetAtCompletion;
        const cv = ev - actualCost;
        const sv = ev - pv;

        // AC = 0: nothing spent yet, assume perfect cost efficiency instead of dividing by zero.
        const cpi = actualCost === 0 ? PERFECT_EFFICIENCY_RATIO : ev / actualCost;
        // PV = 0: nothing was planned yet, assume the schedule is on track instead of dividing by zero.
        const spi = pv === 0 ? PERFECT_EFFICIENCY_RATIO : ev / pv;
        // CPI = 0: cost was incurred with no value earned, fall back to the original budget instead of dividing by zero.
        const eac = cpi === 0 ? budgetAtCompletion : budgetAtCompletion / cpi;
        const vac = budgetAtCompletion - eac;

        return {
            pv,
            ev,
            cv,
            sv,
            cpi,
            spi,
            eac,
            vac,
            cpiInterpretation: EvmCalculationService.interpretCpi(cpi),
            spiInterpretation: EvmCalculationService.interpretSpi(spi),
        };
    }

    private static interpretCpi(cpi: number): CpiInterpretation {
        if (cpi > PERFECT_EFFICIENCY_RATIO) {
            return "Bajo presupuesto";
        }
        if (cpi < PERFECT_EFFICIENCY_RATIO) {
            return "Sobre presupuesto";
        }
        return "En presupuesto";
    }

    private static interpretSpi(spi: number): SpiInterpretation {
        if (spi > PERFECT_EFFICIENCY_RATIO) {
            return "Adelantado";
        }
        if (spi < PERFECT_EFFICIENCY_RATIO) {
            return "Atrasado";
        }
        return "A tiempo";
    }

    /**
     * Consolidates project-level EVM indicators from its activities.
     * Sums absolute BAC/PV/EV/AC first, then derives CPI/SPI/EAC/VAC from those totals
     * (never from averaging each activity's own CPI/SPI).
     */
    static calculateProjectConsolidatedEvm(activities: Activity[]): ProjectConsolidatedEvmResult {
        const totals = activities.reduce(
            (accumulated, activity) => {
                const plannedPercentage = activity.plannedProgressPercentage / PERCENTAGE_SCALE;
                const actualPercentage = activity.actualProgressPercentage / PERCENTAGE_SCALE;

                return {
                    totalBAC: accumulated.totalBAC + activity.budgetAtCompletion,
                    totalPV: accumulated.totalPV + plannedPercentage * activity.budgetAtCompletion,
                    totalEV: accumulated.totalEV + actualPercentage * activity.budgetAtCompletion,
                    totalAC: accumulated.totalAC + activity.actualCost,
                };
            },
            { totalBAC: 0, totalPV: 0, totalEV: 0, totalAC: 0 },
        );

        const totalCV = totals.totalEV - totals.totalAC;
        const totalSV = totals.totalEV - totals.totalPV;
        const totalCPI = totals.totalAC === 0 ? PERFECT_EFFICIENCY_RATIO : totals.totalEV / totals.totalAC;
        const totalSPI = totals.totalPV === 0 ? PERFECT_EFFICIENCY_RATIO : totals.totalEV / totals.totalPV;
        const totalEAC = totalCPI === 0 ? totals.totalBAC : totals.totalBAC / totalCPI;
        const totalVAC = totals.totalBAC - totalEAC;

        return {
            ...totals,
            totalCV,
            totalSV,
            totalCPI,
            totalSPI,
            totalEAC,
            totalVAC,
            cpiInterpretation: EvmCalculationService.interpretCpi(totalCPI),
            spiInterpretation: EvmCalculationService.interpretSpi(totalSPI),
        };
    }
}
