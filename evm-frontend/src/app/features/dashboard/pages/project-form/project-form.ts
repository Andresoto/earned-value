import { Component, inject, signal, effect } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../../../core/services/project.service';
import { AlertService } from '../../../../shared/services/alert.service';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.scss'
})
export class ProjectForm {
  private readonly fb = inject(FormBuilder);
  private readonly projectService = inject(ProjectService);
  private readonly alertService = inject(AlertService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]]
  });

  readonly isLoading = this.projectService.isLoading;
  readonly error = this.projectService.error;
  readonly isEditMode = signal(false);
  readonly projectId = signal<string | null>(null);

  constructor() {
    effect(() => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.projectId.set(id);
        this.isEditMode.set(true);
        this.projectService.getProject(id).subscribe((project) => {
          if (project) {
            this.form.patchValue({
              name: project.name,
              description: project.description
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

    if (this.isEditMode() && this.projectId()) {
      this.projectService
        .updateProject(this.projectId()!, {
          name: formValue.name || '',
          description: formValue.description || ''
        })
        .subscribe((updated) => {
          if (updated) {
            this.alertService.success('Project updated successfully');
            this.router.navigate(['/projects']);
          }
        });
    } else {
      this.projectService
        .createProject({
          name: formValue.name || '',
          description: formValue.description || ''
        })
        .subscribe((created) => {
          if (created) {
            this.alertService.success('Project created successfully');
            this.router.navigate(['/projects']);
          }
        });
    }
  }

  onCancel(): void {
    this.router.navigate(['/projects']);
  }

  getErrorMessage(field: string): string {
    const control = this.form.get(field);
    if (!control || !control.errors) {
      return '';
    }

    if (control.hasError('required')) {
      return `${field.charAt(0).toUpperCase() + field.slice(1)} is required`;
    }
    if (control.hasError('minlength')) {
      const minLength = control.getError('minlength').requiredLength;
      return `${field.charAt(0).toUpperCase() + field.slice(1)} must be at least ${minLength} characters`;
    }
    if (control.hasError('maxlength')) {
      const maxLength = control.getError('maxlength').requiredLength;
      return `${field.charAt(0).toUpperCase() + field.slice(1)} must not exceed ${maxLength} characters`;
    }

    return 'Invalid value';
  }
}
