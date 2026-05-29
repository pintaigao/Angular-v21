import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'tasks'
  },
  {
    path: 'tasks',
    loadComponent: () => import('./pages/tasks-page/tasks-page').then((m) => m.TasksPageComponent)
  },
  {
    path: 'learning',
    loadComponent: () => import('./pages/learning-page/learning-page').then((m) => m.LearningPageComponent)
  },
  {
    path: 'rxjs-lab',
    loadComponent: () => import('./pages/weather-app/weather-page').then((m) => m.RxjsLabPageComponent)
  },
  {
    path: 'change-detection',
    loadComponent: () => import('./pages/change-detection-page/change-detection-page').then((m) => m.ChangeDetectionPageComponent)
  },
  {
    path: 'senior-rxjs',
    loadComponent: () => import('./pages/senior-rxjs-page/senior-rxjs-page').then((m) => m.SeniorRxjsPageComponent)
  },
  {
    path: '**',
    redirectTo: 'tasks'
  }
];
