import { Injectable, signal } from '@angular/core';

export type AlertType = 'success' | 'error' | 'info' | 'warning';

export interface AlertState {
  message: string;
  type: AlertType;
}

@Injectable({ providedIn: 'root' })
export class AlertService {
  private static readonly AUTO_DISMISS_MS = 4000;
  private timeoutId?: ReturnType<typeof setTimeout>;

  readonly alert = signal<AlertState | null>(null);

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  warning(message: string): void {
    this.show(message, 'warning');
  }

  dismiss(): void {
    clearTimeout(this.timeoutId);
    this.alert.set(null);
  }

  private show(message: string, type: AlertType): void {
    clearTimeout(this.timeoutId);
    this.alert.set({ message, type });
    this.timeoutId = setTimeout(() => this.dismiss(), AlertService.AUTO_DISMISS_MS);
  }
}
