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
    path: '**',
    redirectTo: 'tasks'
  }
];
