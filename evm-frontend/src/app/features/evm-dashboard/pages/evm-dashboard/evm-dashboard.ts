import { Component, DestroyRef, ElementRef, computed, effect, inject, input, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Chart, ChartConfiguration } from 'chart.js/auto';
import { EvmSummaryService } from '../../services/evm-summary.service';
import { ProjectEvmSummaryResponse } from '../../models/project-evm-summary.interface';

@Component({
  selector: 'app-evm-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './evm-dashboard.html',
  styleUrl: './evm-dashboard.scss'
})
export class EvmDashboard {
  readonly projectId = input.required<string>();

  private readonly chartCanvasRef = viewChild<ElementRef<HTMLCanvasElement>>('evmChartCanvas');
  private chart: Chart | null = null;

  private readonly evmSummaryService = inject(EvmSummaryService);

  readonly summary = this.evmSummaryService.summary;
  readonly isLoading = this.evmSummaryService.isLoading;
  readonly error = this.evmSummaryService.error;

  readonly projectSummary = computed(() => this.summary()?.projectSummary ?? null);
  readonly activitiesDetails = computed(() => this.summary()?.activitiesDetails ?? []);

  constructor() {
    effect(() => {
      this.evmSummaryService.getProjectSummary(this.projectId()).subscribe();
    }, { allowSignalWrites: true });

    effect(() => {
      const data = this.summary();
      const canvasRef = this.chartCanvasRef();
      if (data && canvasRef) {
        this.renderChart(data, canvasRef.nativeElement);
      }
    });

    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }

  statusClass(indexValue: number): 'status-green' | 'status-red' {
    return indexValue >= 1 ? 'status-green' : 'status-red';
  }

  private renderChart(data: ProjectEvmSummaryResponse, canvas: HTMLCanvasElement): void {
    const labels = data.activitiesDetails.map(({ activity }) => activity.name);
    const pvData = data.activitiesDetails.map(({ evm }) => evm.pv);
    const evData = data.activitiesDetails.map(({ evm }) => evm.ev);
    const acData = data.activitiesDetails.map(({ activity }) => activity.actualCost);

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'PV', data: pvData, backgroundColor: '#3b82f6' },
          { label: 'EV', data: evData, backgroundColor: '#22c55e' },
          { label: 'AC', data: acData, backgroundColor: '#ef4444' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          title: { display: true, text: 'PV vs EV vs AC por Actividad' }
        },
        scales: { y: { beginAtZero: true } }
      }
    };

    this.chart?.destroy();
    this.chart = new Chart(canvas, config);
  }
}

