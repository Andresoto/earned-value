import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/dashboard/pages/dashboard').then((m) => m.Dashboard)
      },
      {
        path: 'projects',
        loadComponent: () => import('./features/projects/project-list/project-list').then((m) => m.ProjectList)
      },
      {
        path: 'projects/new',
        loadComponent: () => import('./features/projects/project-form/project-form').then((m) => m.ProjectForm)
      },
      {
        path: 'projects/edit/:id',
        loadComponent: () => import('./features/projects/project-form/project-form').then((m) => m.ProjectForm)
      }
    ]
  }
];
