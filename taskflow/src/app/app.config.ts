import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { routes } from './app.routes';
import { TasksEffects } from './state/tasks/tasks.effects';
import { tasksFeatureKey, tasksReducer } from './state/tasks/tasks.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideStore({
      [tasksFeatureKey]: tasksReducer
    }),
    provideEffects(TasksEffects)
  ]
};
