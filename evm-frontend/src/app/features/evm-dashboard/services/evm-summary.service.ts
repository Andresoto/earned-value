import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ProjectEvmSummaryResponse } from '../models/project-evm-summary.interface';

@Injectable({ providedIn: 'root' })
export class EvmSummaryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  readonly summary = signal<ProjectEvmSummaryResponse | null>(null);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  getProjectSummary(projectId: string): Observable<ProjectEvmSummaryResponse | null> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.get<ProjectEvmSummaryResponse>(`${this.apiUrl}/${projectId}/summary`).pipe(
      tap((data) => this.summary.set(data)),
      catchError((err) => this.handleError(err, 'Failed to load project summary', null)),
      finalize(() => this.isLoading.set(false))
    );
  }

  private handleError<T>(err: unknown, defaultMessage: string, fallback: T): Observable<T> {
    const message = err instanceof Error ? err.message : defaultMessage;
    this.error.set(message);
    console.error(defaultMessage, err);
    return of(fallback);
  }
}
