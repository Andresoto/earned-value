import { Component, inject, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../../../core/services/project.service';
import { AlertService } from '../../../../shared/services/alert.service';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './project-list.html',
  styleUrl: './project-list.scss'
})
export class ProjectList {
  private readonly projectService = inject(ProjectService);
  private readonly alertService = inject(AlertService);
  private readonly confirmDialogService = inject(ConfirmDialogService);

  readonly projects = this.projectService.projects;
  readonly isLoading = this.projectService.isLoading;
  readonly error = this.projectService.error;

  constructor() {
    effect(() => {
      this.projectService.loadProjects().subscribe();
    }, { allowSignalWrites: true });
  }

  onDeleteProject(projectId: string, projectName: string): void {
    this.confirmDialogService
      .confirm({
        title: 'Delete Project',
        message: `Are you sure you want to delete project "${projectName}"?`,
        confirmLabel: 'Delete'
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.projectService.deleteProject(projectId).subscribe((success) => {
          if (success) {
            this.alertService.success('Project deleted successfully');
          } else {
            this.alertService.error('Failed to delete project');
          }
        });
      });
  }
}
