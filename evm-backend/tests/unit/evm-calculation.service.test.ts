import { EvmCalculationService } from "../../src/domain/services/evm-calculation.service";

describe("EvmCalculationService", () => {
    it("calculates indicators for normal values", () => {
        const result = EvmCalculationService.calculate({
            budgetAtCompletion: 10000,
            plannedPercentage: 0.5,
            actualPercentage: 0.4,
            actualCost: 4500,
        });

        expect(result.pv).toBe(5000);
        expect(result.ev).toBe(4000);
        expect(result.cv).toBe(-500);
        expect(result.sv).toBe(-1000);
        expect(result.cpi).toBeCloseTo(0.8889, 4);
        expect(result.spi).toBe(0.8);
        expect(result.eac).toBe(11250);
        expect(result.vac).toBe(-1250);
        expect(result.cpiInterpretation).toBe("Sobre presupuesto");
        expect(result.spiInterpretation).toBe("Atrasado");
    });

    it("handles AC = 0 without dividing by zero", () => {
        const result = EvmCalculationService.calculate({
            budgetAtCompletion: 10000,
            plannedPercentage: 0.3,
            actualPercentage: 0.2,
            actualCost: 0,
        });

        expect(result.pv).toBe(3000);
        expect(result.ev).toBe(2000);
        expect(result.cv).toBe(2000);
        expect(result.cpi).toBe(1);
        expect(result.eac).toBe(10000);
        expect(result.vac).toBe(0);
        expect(result.cpiInterpretation).toBe("En presupuesto");
        expect(result.spiInterpretation).toBe("Atrasado");
    });

    it("handles PV = 0 (no planned progress yet) without dividing by zero", () => {
        const result = EvmCalculationService.calculate({
            budgetAtCompletion: 10000,
            plannedPercentage: 0,
            actualPercentage: 0.1,
            actualCost: 800,
        });

        expect(result.pv).toBe(0);
        expect(result.ev).toBe(1000);
        expect(result.sv).toBe(1000);
        expect(result.spi).toBe(1);
        expect(result.cpi).toBe(1.25);
        expect(result.eac).toBe(8000);
        expect(result.vac).toBe(2000);
        expect(result.spiInterpretation).toBe("A tiempo");
        expect(result.cpiInterpretation).toBe("Bajo presupuesto");
    });

    it("handles actual progress = 0 (no value earned yet) without dividing by zero", () => {
        const result = EvmCalculationService.calculate({
            budgetAtCompletion: 10000,
            plannedPercentage: 0.5,
            actualPercentage: 0,
            actualCost: 1000,
        });

        expect(result.ev).toBe(0);
        expect(result.cv).toBe(-1000);
        expect(result.sv).toBe(-5000);
        expect(result.cpi).toBe(0);
        expect(result.spi).toBe(0);
        expect(result.eac).toBe(10000);
        expect(result.vac).toBe(0);
        expect(result.cpiInterpretation).toBe("Sobre presupuesto");
        expect(result.spiInterpretation).toBe("Atrasado");
    });
});
