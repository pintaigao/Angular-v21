import { TestBed } from '@angular/core/testing';
import { Action } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { firstValueFrom, Observable, of, throwError } from 'rxjs';
import { TasksService } from '../../pages/tasks-page/tasks.service';
import { searchTasks, searchTasksFailure, searchTasksSuccess } from './tasks.actions';
import { TasksEffects } from './tasks.effects';
import { provideStore } from '@ngrx/store';
import { tasksFeatureKey, tasksReducer } from './tasks.reducer';

describe('TasksEffects', () => {
  let actions$: Observable<Action>;
  let effects: TasksEffects;

  const filteredTasks = [
    {id: 3, title: 'Add RxJS search stream', status: 'todo' as const, priority: 'high' as const}
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TasksEffects,
        provideMockActions(() => actions$),
        provideStore({
          [tasksFeatureKey]: tasksReducer
        })
      ]
    });
  });

  it('returns a success action when a search request succeeds', async () => {
    TestBed.overrideProvider(TasksService, {
      useValue: {
        searchTasks: () => of(filteredTasks)
      }
    });

    effects = TestBed.inject(TasksEffects);
    actions$ = of(searchTasks({query: 'rxjs', status: 'all'}));

    await expect(firstValueFrom(effects.searchTasks$)).resolves.toEqual(
      searchTasksSuccess({filteredTasks})
    );
  });

  it('returns a failure action when a search request fails', async () => {
    TestBed.overrideProvider(TasksService, {
      useValue: {
        searchTasks: () => throwError(() => new Error('search failed'))
      }
    });

    effects = TestBed.inject(TasksEffects);
    actions$ = of(searchTasks({query: 'rxjs', status: 'all'}));

    await expect(firstValueFrom(effects.searchTasks$)).resolves.toEqual(
      searchTasksFailure({errorMessage: 'Failed to load tasks.'})
    );
  });
});
