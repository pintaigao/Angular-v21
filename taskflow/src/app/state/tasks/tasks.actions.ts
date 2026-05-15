import { createAction, props } from '@ngrx/store';
import { TaskItem } from '../../pages/tasks-page/tasks.service';
import type { StatusFilter } from './tasks.reducer';

export const setTasks = createAction('[Tasks] Set Tasks', props<{tasks: TaskItem[]}>());

export const setFilteredTasks = createAction('[Tasks] Set Filtered Tasks', props<{filteredTasks: TaskItem[]}>());

export const setStatusFilter = createAction('[Tasks] Set Status Filter', props<{statusFilter: StatusFilter}>());

export const setSearchTerm = createAction('[Tasks] Set Search Term', props<{searchTerm: string}>());

export const setLoading = createAction('[Tasks] Set Loading', props<{loading: boolean}>());

export const setErrorMessage = createAction('[Tasks] Set Error Message', props<{errorMessage: string}>());

// addTask 表示“一个已经提交成功的新任务要进入全局任务列表”。
// addTask means “a newly submitted task should enter the global task list.”
export const addTask = createAction('[Tasks] Add Task', props<{task: TaskItem}>());

// searchTasks 表示“开始一次异步搜索请求”。
// searchTasks means “start one async search request.”
export const searchTasks = createAction(
  '[Tasks] Search Tasks',
  props<{query: string; status: StatusFilter}>()
);

// searchTasksSuccess 表示“异步搜索成功，并带回结果”。
// searchTasksSuccess means “the async search succeeded and returned data.”
export const searchTasksSuccess = createAction(
  '[Tasks] Search Tasks Success',
  props<{filteredTasks: TaskItem[]}>()
);

// searchTasksFailure 表示“异步搜索失败，并带回错误信息”。
// searchTasksFailure means “the async search failed and returned an error message.”
export const searchTasksFailure = createAction(
  '[Tasks] Search Tasks Failure',
  props<{errorMessage: string}>()
);
