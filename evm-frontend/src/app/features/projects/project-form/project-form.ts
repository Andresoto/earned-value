import { Component, inject, signal, effect } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../../core/services/project.service';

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
    effect(async () => {
      const id = this.route.snapshot.paramMap.get('id');
      if (id) {
        this.projectId.set(id);
        this.isEditMode.set(true);
        const project = await this.projectService.getProject(id);
        if (project) {
          this.form.patchValue({
            name: project.name,
            description: project.description
          });
        }
      }
    });
  }

  async onSubmit(): Promise<void> {
    if (!this.form.valid) {
      return;
    }

    const formValue = this.form.getRawValue();

    if (this.isEditMode() && this.projectId()) {
      const success = await this.projectService.updateProject(this.projectId()!, {
        name: formValue.name || '',
        description: formValue.description || ''
      });
      if (success) {
        alert('Project updated successfully');
        this.router.navigate(['/projects']);
      }
    } else {
      const success = await this.projectService.createProject({
        name: formValue.name || '',
        description: formValue.description || ''
      });
      if (success) {
        alert('Project created successfully');
        this.router.navigate(['/projects']);
      }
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
