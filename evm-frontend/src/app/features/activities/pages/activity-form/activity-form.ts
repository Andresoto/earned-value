import { Component, inject, input, computed, effect } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ActivityService } from '../../../../core/services/activity.service';
import { AlertService } from '../../../../shared/services/alert.service';

@Component({
  selector: 'app-activity-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './activity-form.html',
  styleUrl: './activity-form.scss'
})
export class ActivityForm {
  readonly projectId = input.required<string>();
  readonly activityId = input<string | undefined>(undefined);

  private readonly fb = inject(FormBuilder);
  private readonly activityService = inject(ActivityService);
  private readonly alertService = inject(AlertService);
  private readonly router = inject(Router);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    budgetAtCompletion: [0, [Validators.required, Validators.min(0)]],
    plannedProgressPercentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    actualProgressPercentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    actualCost: [0, [Validators.required, Validators.min(0)]]
  });

  readonly isLoading = this.activityService.isLoading;
  readonly error = this.activityService.error;
  readonly isEditMode = computed(() => !!this.activityId());

  constructor() {
    effect(() => {
      const id = this.activityId();
      if (id) {
        this.activityService.getActivity(id).subscribe((activity) => {
          if (activity) {
            this.form.patchValue({
              name: activity.name,
              budgetAtCompletion: activity.budgetAtCompletion,
              plannedProgressPercentage: activity.plannedProgressPercentage,
              actualProgressPercentage: activity.actualProgressPercentage,
              actualCost: activity.actualCost
            });
          }
        });
      }
    });
  }

  onSubmit(): void {
    if (!this.form.valid) {
      return;
    }

    const formValue = this.form.getRawValue();
    const data = {
      name: formValue.name || '',
      budgetAtCompletion: formValue.budgetAtCompletion ?? 0,
      plannedProgressPercentage: formValue.plannedProgressPercentage ?? 0,
      actualProgressPercentage: formValue.actualProgressPercentage ?? 0,
      actualCost: formValue.actualCost ?? 0
    };

    const activityId = this.activityId();

    if (activityId) {
      this.activityService.updateActivity(activityId, data).subscribe((updated) => {
        if (updated) {
          this.alertService.success('Activity updated successfully');
          this.router.navigate(['/projects', this.projectId(), 'activities']);
        }
      });
    } else {
      this.activityService.createActivity(this.projectId(), data).subscribe((created) => {
        if (created) {
          this.alertService.success('Activity created successfully');
          this.router.navigate(['/projects', this.projectId(), 'activities']);
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/projects', this.projectId(), 'activities']);
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors) {
      return '';
    }

    if (control.hasError('required')) {
      return `${field} is required`;
    }
    if (control.hasError('minlength')) {
      const minLength = control.getError('minlength').requiredLength;
      return `${field} must be at least ${minLength} characters`;
    }
    if (control.hasError('maxlength')) {
      const maxLength = control.getError('maxlength').requiredLength;
      return `${field} must not exceed ${maxLength} characters`;
    }
    if (control.hasError('min')) {
      const min = control.getError('min').min;
      return `${field} must be greater than or equal to ${min}`;
    }
    if (control.hasError('max')) {
      const max = control.getError('max').max;
      return `${field} must be less than or equal to ${max}`;
    }

    return 'Invalid value';
  }
}
