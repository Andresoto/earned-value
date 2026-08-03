import { Component, inject, input, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ActivityService } from '../../../../core/services/activity.service';
import { AlertService } from '../../../../shared/services/alert.service';
import { ConfirmDialogService } from '../../../../shared/services/confirm-dialog.service';

@Component({
  selector: 'app-activity-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './activity-list.html',
  styleUrl: './activity-list.scss'
})
export class ActivityList {
  readonly projectId = input.required<string>();

  private readonly activityService = inject(ActivityService);
  private readonly alertService = inject(AlertService);
  private readonly confirmDialogService = inject(ConfirmDialogService);

  readonly activities = this.activityService.activities;
  readonly isLoading = this.activityService.isLoading;
  readonly error = this.activityService.error;

  constructor() {
    effect(() => {
      this.activityService.getActivitiesByProject(this.projectId()).subscribe();
    }, { allowSignalWrites: true });
  }

  onDeleteActivity(activityId: string, activityName: string): void {
    this.confirmDialogService
      .confirm({
        title: 'Delete Activity',
        message: `Are you sure you want to delete activity "${activityName}"?`,
        confirmLabel: 'Delete'
      })
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.activityService.deleteActivity(activityId).subscribe((success) => {
          if (success) {
            this.alertService.success('Activity deleted successfully');
          } else {
            this.alertService.error('Failed to delete activity');
          }
        });
      });
  }
}
