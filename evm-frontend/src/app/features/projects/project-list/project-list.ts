import { Component, inject, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../../core/services/project.service';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss'
})
export class ProjectList {
  private readonly projectService = inject(ProjectService);

  readonly projects = this.projectService.projects;
  readonly isLoading = this.projectService.isLoading;
  readonly error = this.projectService.error;

  constructor() {
    effect(() => {
      this.projectService.loadProjects();
    }, { allowSignalWrites: true });
  }

  async onDeleteProject(projectId: string, projectName: string): Promise<void> {
    if (confirm(`Are you sure you want to delete project "${projectName}"?`)) {
      const success = await this.projectService.deleteProject(projectId);
      if (success) {
        alert('Project deleted successfully');
      } else {
        alert('Failed to delete project');
      }
    }
  }
}
