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

// A ratio of 1 means "on track"; used as the safe fallback whenever a performance index would otherwise divide by zero.
const PERFECT_EFFICIENCY_RATIO = 1;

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
}
