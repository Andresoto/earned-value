import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Project, CreateProjectDto, UpdateProjectDto } from '../../../shared/models/project.interface';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  readonly projects = signal<Project[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  loadProjects(): Observable<Project[]> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.get<Project[]>(this.apiUrl).pipe(
      tap((data) => this.projects.set(data)),
      catchError((err) => this.handleError(err, 'Failed to load projects', [])),
      finalize(() => this.isLoading.set(false))
    );
  }

  getProject(id: string): Observable<Project | null> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.get<Project>(`${this.apiUrl}/${id}`).pipe(
      catchError((err) => this.handleError(err, 'Failed to load project', null)),
      finalize(() => this.isLoading.set(false))
    );
  }

  createProject(data: CreateProjectDto): Observable<Project | null> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.post<Project>(this.apiUrl, data).pipe(
      tap((newProject) => this.projects.update((projects) => [...projects, newProject])),
      catchError((err) => this.handleError(err, 'Failed to create project', null)),
      finalize(() => this.isLoading.set(false))
    );
  }

  updateProject(id: string, data: UpdateProjectDto): Observable<Project | null> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.put<Project>(`${this.apiUrl}/${id}`, data).pipe(
      tap((updated) => this.projects.update((projects) => projects.map((p) => (p.id === id ? updated : p)))),
      catchError((err) => this.handleError(err, 'Failed to update project', null)),
      finalize(() => this.isLoading.set(false))
    );
  }

  deleteProject(id: string): Observable<boolean> {
    this.isLoading.set(true);
    this.error.set(null);
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      map(() => {
        this.projects.update((projects) => projects.filter((p) => p.id !== id));
        return true;
      }),
      catchError((err) => this.handleError(err, 'Failed to delete project', false)),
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
