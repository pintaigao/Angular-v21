import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, debounceTime, distinctUntilChanged, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { TasksService } from '../../pages/tasks-page/tasks.service';
import { searchTasks, searchTasksFailure, searchTasksSuccess, setSearchTerm, setStatusFilter, setTasks } from './tasks.actions';
import { selectSearchTerm, selectStatusFilter } from './tasks.reducer';

@Injectable()
export class TasksEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly tasksService = inject(TasksService);

  // 用户输入搜索词时，不直接请求，而是先等待 250ms。
  // When the user types a search term, do not request immediately; wait 250ms first.
  readonly searchAfterSearchTermChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(setSearchTerm),
      map(({searchTerm}) => searchTerm.trim().toLowerCase()),
      debounceTime(250),
      distinctUntilChanged(),
      withLatestFrom(this.store.select(selectStatusFilter)),
      map(([query, status]) => searchTasks({query, status}))
    )
  );

  // 状态筛选变化，或原始任务加载完成时，立刻触发一次搜索。
  // When the status filter changes, or the raw task list finishes loading, trigger a search immediately.
  readonly searchAfterStatusChangedOrTasksLoaded$ = createEffect(() =>
    this.actions$.pipe(
      ofType(setStatusFilter, setTasks),
      withLatestFrom(
        this.store.select(selectSearchTerm),
        this.store.select(selectStatusFilter)
      ),
      map(([, searchTerm, status]) => searchTasks({query: searchTerm.trim().toLowerCase(), status}))
    )
  );

  // 真正的异步请求放在 Effect 中：接收 action，调用 service，再把结果转成新的 action。
  // The actual async request lives in the Effect: receive an action, call the service, then convert the result into a new action.
  readonly searchTasks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(searchTasks),
      switchMap(({query, status}) =>
        this.tasksService.searchTasks(query, status).pipe(
          map((filteredTasks) => searchTasksSuccess({filteredTasks})),
          catchError(() => of(searchTasksFailure({errorMessage: 'Failed to load tasks.'})))
        )
      )
    )
  );
}
