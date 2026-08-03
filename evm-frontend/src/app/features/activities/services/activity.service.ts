import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Activity, CreateActivityDto, UpdateActivityDto } from '../../../shared/models/activity.interface';

@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  readonly activities = signal<Activity[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  getActivitiesByProject(projectId: string): Observable<Activity[]> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.get<Activity[]>(`${this.apiUrl}/projects/${projectId}/activities`).pipe(
      tap((data) => this.activities.set(data)),
      catchError((err) => this.handleError(err, 'Failed to load activities', [])),
      finalize(() => this.isLoading.set(false))
    );
  }

  getActivity(id: string): Observable<Activity | null> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.get<Activity>(`${this.apiUrl}/activities/${id}`).pipe(
      catchError((err) => this.handleError(err, 'Failed to load activity', null)),
      finalize(() => this.isLoading.set(false))
    );
  }

  createActivity(projectId: string, data: CreateActivityDto): Observable<Activity | null> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.post<Activity>(`${this.apiUrl}/projects/${projectId}/activities`, data).pipe(
      tap((newActivity) => this.activities.update((activities) => [...activities, newActivity])),
      catchError((err) => this.handleError(err, 'Failed to create activity', null)),
      finalize(() => this.isLoading.set(false))
    );
  }

  updateActivity(id: string, data: UpdateActivityDto): Observable<Activity | null> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.put<Activity>(`${this.apiUrl}/activities/${id}`, data).pipe(
      tap((updated) =>
        this.activities.update((activities) => activities.map((a) => (a.id === id ? updated : a)))
      ),
      catchError((err) => this.handleError(err, 'Failed to update activity', null)),
      finalize(() => this.isLoading.set(false))
    );
  }

  deleteActivity(id: string): Observable<boolean> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.delete(`${this.apiUrl}/activities/${id}`).pipe(
      map(() => {
        this.activities.update((activities) => activities.filter((a) => a.id !== id));
        return true;
      }),
      catchError((err) => this.handleError(err, 'Failed to delete activity', false)),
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
