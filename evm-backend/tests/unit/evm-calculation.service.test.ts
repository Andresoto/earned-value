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
    describe("calculate", () => {
        it("computes favorable indicators when the project is ahead and under budget", () => {
            // Arrange
            const input = {
                budgetAtCompletion: 1000,
                plannedPercentage: 0.4,
                actualPercentage: 0.5,
                actualCost: 250,
            };

            // Act
            const result = EvmCalculationService.calculate(input);

            // Assert
            expect(result.pv).toBe(400);
            expect(result.ev).toBe(500);
            expect(result.cv).toBe(250);
            expect(result.sv).toBe(100);
            expect(result.cpi).toBe(2);
            expect(result.spi).toBe(1.25);
            expect(result.eac).toBe(500);
            expect(result.vac).toBe(500);
            expect(result.cpiInterpretation).toBe("Bajo presupuesto");
            expect(result.spiInterpretation).toBe("Adelantado");
        });

        it("computes unfavorable indicators when the project is behind and over budget", () => {
            // Arrange
            const input = {
                budgetAtCompletion: 1000,
                plannedPercentage: 0.6,
                actualPercentage: 0.3,
                actualCost: 600,
            };

            // Act
            const result = EvmCalculationService.calculate(input);

            // Assert
            expect(result.pv).toBe(600);
            expect(result.ev).toBe(300);
            expect(result.cv).toBe(-300);
            expect(result.sv).toBe(-300);
            expect(result.cpi).toBe(0.5);
            expect(result.spi).toBe(0.5);
            expect(result.eac).toBe(2000);
            expect(result.vac).toBe(-1000);
            expect(result.cpiInterpretation).toBe("Sobre presupuesto");
            expect(result.spiInterpretation).toBe("Atrasado");
        });

        it("interprets CPI = 1 and SPI = 1 as exactly on budget and on schedule", () => {
            // Arrange
            const input = {
                budgetAtCompletion: 1000,
                plannedPercentage: 0.5,
                actualPercentage: 0.5,
                actualCost: 500,
            };

            // Act
            const result = EvmCalculationService.calculate(input);

            // Assert
            expect(result.cv).toBe(0);
            expect(result.sv).toBe(0);
            expect(result.cpi).toBe(1);
            expect(result.spi).toBe(1);
            expect(result.eac).toBe(1000);
            expect(result.vac).toBe(0);
            expect(result.cpiInterpretation).toBe("En presupuesto");
            expect(result.spiInterpretation).toBe("A tiempo");
        });

        it("falls back to perfect cost efficiency when AC = 0, avoiding division by zero", () => {
            // Arrange
            const input = {
                budgetAtCompletion: 1000,
                plannedPercentage: 0.4,
                actualPercentage: 0.2,
                actualCost: 0,
            };

            // Act
            const result = EvmCalculationService.calculate(input);

            // Assert
            expect(result.pv).toBe(400);
            expect(result.ev).toBe(200);
            expect(result.cv).toBe(200);
            expect(result.cpi).toBe(1);
            expect(Number.isFinite(result.cpi)).toBe(true);
            expect(result.eac).toBe(1000);
            expect(result.vac).toBe(0);
            expect(result.cpiInterpretation).toBe("En presupuesto");
            expect(result.spi).toBe(0.5);
            expect(result.spiInterpretation).toBe("Atrasado");
        });

        it("falls back to on-schedule performance when PV = 0, avoiding division by zero", () => {
            // Arrange
            const input = {
                budgetAtCompletion: 1000,
                plannedPercentage: 0,
                actualPercentage: 0.2,
                actualCost: 100,
            };

            // Act
            const result = EvmCalculationService.calculate(input);

            // Assert
            expect(result.pv).toBe(0);
            expect(result.ev).toBe(200);
            expect(result.sv).toBe(200);
            expect(result.spi).toBe(1);
            expect(Number.isFinite(result.spi)).toBe(true);
            expect(result.spiInterpretation).toBe("A tiempo");
            expect(result.cpi).toBe(2);
            expect(result.eac).toBe(500);
            expect(result.vac).toBe(500);
        });

        it("zeroes EV and flags a schedule/cost delay when actual progress = 0", () => {
            // Arrange
            const input = {
                budgetAtCompletion: 1000,
                plannedPercentage: 0.5,
                actualPercentage: 0,
                actualCost: 300,
            };

            // Act
            const result = EvmCalculationService.calculate(input);

            // Assert
            expect(result.ev).toBe(0);
            expect(result.cv).toBe(-300);
            expect(result.sv).toBe(-500);
            expect(result.cpi).toBe(0);
            expect(result.spi).toBe(0);
            // CPI = 0 has no ratio to divide by, so EAC safely falls back to the original budget.
            expect(result.eac).toBe(1000);
            expect(result.vac).toBe(0);
            expect(result.cpiInterpretation).toBe("Sobre presupuesto");
            expect(result.spiInterpretation).toBe("Atrasado");
        });
    });

    describe("calculateProjectConsolidatedEvm", () => {
        it("derives totals from summed absolute values instead of averaging individual CPI/SPI", () => {
            // Arrange: activity CPIs are 2 and 0.6667 (naive average would be ~1.333),
            // but summing AC/EV first must yield a total CPI of exactly 1.
            const activities = [
                buildActivity({
                    budgetAtCompletion: 2000,
                    plannedProgressPercentage: 50,
                    actualProgressPercentage: 50,
                    actualCost: 500,
                }),
                buildActivity({
                    budgetAtCompletion: 2000,
                    plannedProgressPercentage: 50,
                    actualProgressPercentage: 50,
                    actualCost: 1500,
                }),
            ];

            // Act
            const result = EvmCalculationService.calculateProjectConsolidatedEvm(activities);

            // Assert
            expect(result.totalBAC).toBe(4000);
            expect(result.totalPV).toBe(2000);
            expect(result.totalEV).toBe(2000);
            expect(result.totalAC).toBe(2000);
            expect(result.totalCV).toBe(0);
            expect(result.totalSV).toBe(0);
            expect(result.totalCPI).toBe(1);
            expect(result.totalSPI).toBe(1);
            expect(result.totalEAC).toBe(4000);
            expect(result.totalVAC).toBe(0);
            expect(result.cpiInterpretation).toBe("En presupuesto");
            expect(result.spiInterpretation).toBe("A tiempo");
        });

        it("returns every total as 0 and every index as 1 when there are no activities", () => {
            // Arrange
            const activities: Activity[] = [];

            // Act
            const result = EvmCalculationService.calculateProjectConsolidatedEvm(activities);

            // Assert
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

        it("falls back EAC to the budget when total CPI is exactly 0 (cost incurred, no value earned)", () => {
            // Arrange: no progress delivered yet, but cost was already incurred, so total EV = 0 while total AC > 0.
            const activities = [
                buildActivity({
                    budgetAtCompletion: 1000,
                    plannedProgressPercentage: 50,
                    actualProgressPercentage: 0,
                    actualCost: 300,
                }),
            ];

            // Act
            const result = EvmCalculationService.calculateProjectConsolidatedEvm(activities);

            // Assert
            expect(result.totalEV).toBe(0);
            expect(result.totalAC).toBe(300);
            expect(result.totalCV).toBe(-300);
            expect(result.totalSV).toBe(-500);
            expect(result.totalCPI).toBe(0);
            expect(result.totalSPI).toBe(0);
            // CPI = 0 has no ratio to divide by, so EAC safely falls back to the total budget.
            expect(result.totalEAC).toBe(1000);
            expect(result.totalVAC).toBe(0);
            expect(result.cpiInterpretation).toBe("Sobre presupuesto");
            expect(result.spiInterpretation).toBe("Atrasado");
        });

        it("keeps EAC equal to the budget when activities exist but have no progress or cost yet", () => {
            // Arrange: freshly created activities have a budget but zero planned/actual progress and zero cost.
            const activities = [
                buildActivity({
                    budgetAtCompletion: 1000,
                    plannedProgressPercentage: 0,
                    actualProgressPercentage: 0,
                    actualCost: 0,
                }),
            ];

            // Act
            const result = EvmCalculationService.calculateProjectConsolidatedEvm(activities);

            // Assert
            expect(result.totalBAC).toBe(1000);
            expect(result.totalPV).toBe(0);
            expect(result.totalEV).toBe(0);
            expect(result.totalAC).toBe(0);
            expect(result.totalCV).toBe(0);
            expect(result.totalSV).toBe(0);
            expect(result.totalCPI).toBe(1);
            expect(result.totalSPI).toBe(1);
            expect(result.totalEAC).toBe(1000);
            expect(result.totalVAC).toBe(0);
            expect(result.cpiInterpretation).toBe("En presupuesto");
            expect(result.spiInterpretation).toBe("A tiempo");
        });
    });
});
