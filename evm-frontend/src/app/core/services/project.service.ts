import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Project, CreateProjectDto, UpdateProjectDto } from '../models/project.interface';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/projects`;

  readonly projects = signal<Project[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  async loadProjects(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);
    try {
      const data = await firstValueFrom(this.http.get<Project[]>(this.apiUrl));
      this.projects.set(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load projects';
      this.error.set(message);
      console.error('Failed to load projects:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async getProject(id: string): Promise<Project | null> {
    this.isLoading.set(true);
    this.error.set(null);
    try {
      return await firstValueFrom(this.http.get<Project>(`${this.apiUrl}/${id}`));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load project';
      this.error.set(message);
      console.error('Failed to load project:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async createProject(data: CreateProjectDto): Promise<Project | null> {
    this.isLoading.set(true);
    this.error.set(null);
    try {
      const newProject = await firstValueFrom(this.http.post<Project>(this.apiUrl, data));
      this.projects.update((projects) => [...projects, newProject]);
      return newProject;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create project';
      this.error.set(message);
      console.error('Failed to create project:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateProject(id: string, data: UpdateProjectDto): Promise<Project | null> {
    this.isLoading.set(true);
    this.error.set(null);
    try {
      const updated = await firstValueFrom(
        this.http.patch<Project>(`${this.apiUrl}/${id}`, data)
      );
      this.projects.update((projects) =>
        projects.map((p) => (p.id === id ? updated : p))
      );
      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update project';
      this.error.set(message);
      console.error('Failed to update project:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteProject(id: string): Promise<boolean> {
    this.isLoading.set(true);
    this.error.set(null);
    try {
      await firstValueFrom(this.http.delete(`${this.apiUrl}/${id}`));
      this.projects.update((projects) => projects.filter((p) => p.id !== id));
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete project';
      this.error.set(message);
      console.error('Failed to delete project:', err);
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }
}
