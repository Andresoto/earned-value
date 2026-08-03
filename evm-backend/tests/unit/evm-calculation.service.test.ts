import { EvmCalculationService } from "../../src/domain/services/evm-calculation.service";
import { Activity } from "../../src/domain/activity/activity.entity";

function buildActivity(props: {
    budgetAtCompletion: number;
    plannedProgressPercentage: number;
    actualProgressPercentage: number;
    actualCost: number;
}): Activity {
    const now = new Date();
    return Activity.reconstruct({
        id: "11111111-1111-1111-1111-111111111111",
        name: "Test activity",
        projectId: "22222222-2222-2222-2222-222222222222",
        createdAt: now,
        updatedAt: now,
        ...props,
    });
}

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

    describe("calculateProjectConsolidatedEvm", () => {
        it("sums absolute BAC/PV/EV/AC across activities before deriving CPI/SPI/EAC/VAC", () => {
            const activities = [
                buildActivity({
                    budgetAtCompletion: 10000,
                    plannedProgressPercentage: 50,
                    actualProgressPercentage: 40,
                    actualCost: 4500,
                }),
                buildActivity({
                    budgetAtCompletion: 5000,
                    plannedProgressPercentage: 100,
                    actualProgressPercentage: 100,
                    actualCost: 5200,
                }),
            ];

            const result = EvmCalculationService.calculateProjectConsolidatedEvm(activities);

            expect(result.totalBAC).toBe(15000);
            expect(result.totalPV).toBe(10000);
            expect(result.totalEV).toBe(9000);
            expect(result.totalAC).toBe(9700);
            expect(result.totalCV).toBe(-700);
            expect(result.totalSV).toBe(-1000);
            expect(result.totalCPI).toBeCloseTo(0.9278, 4);
            expect(result.totalSPI).toBe(0.9);
            expect(result.totalEAC).toBeCloseTo(16166.6667, 4);
            expect(result.totalVAC).toBeCloseTo(-1166.6667, 4);
            expect(result.cpiInterpretation).toBe("Sobre presupuesto");
            expect(result.spiInterpretation).toBe("Atrasado");
        });

        it("returns safe zeros for an empty activities array", () => {
            const result = EvmCalculationService.calculateProjectConsolidatedEvm([]);

            expect(result).toEqual({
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
        });
    });
});
