import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/layout/main-layout/main-layout').then((m) => m.MainLayout),
    children: [
      {
        path: '',
        loadComponent: () => import('./features/dashboard/pages/dashboard/dashboard').then((m) => m.Dashboard),
        children: [
          {
            path: 'projects',
            loadComponent: () => import('./features/dashboard/pages/project-list/project-list').then((m) => m.ProjectList)
          },
          {
            path: 'projects/new',
            loadComponent: () => import('./features/dashboard/pages/project-form/project-form').then((m) => m.ProjectForm)
          },
          {
            path: 'projects/edit/:id',
            loadComponent: () => import('./features/dashboard/pages/project-form/project-form').then((m) => m.ProjectForm)
          },
          {
            path: 'projects/:projectId/activities',
            loadComponent: () => import('./features/activities/pages/activity-list/activity-list').then((m) => m.ActivityList)
          },
          {
            path: 'projects/:projectId/activities/new',
            loadComponent: () => import('./features/activities/pages/activity-form/activity-form').then((m) => m.ActivityForm)
          },
          {
            path: 'projects/:projectId/activities/edit/:activityId',
            loadComponent: () => import('./features/activities/pages/activity-form/activity-form').then((m) => m.ActivityForm)
          },
          {
            path: 'projects/:projectId/summary',
            loadComponent: () => import('./features/evm-dashboard/pages/evm-dashboard/evm-dashboard').then((m) => m.EvmDashboard)
          }
        ]
      }
    ]
  }
];
