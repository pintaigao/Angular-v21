import { createFeatureSelector, createReducer, createSelector, on } from '@ngrx/store';
import { TaskItem } from '../../pages/tasks-page/tasks.service';
import { addTask, searchTasks, searchTasksFailure, searchTasksSuccess, setErrorMessage, setFilteredTasks, setLoading, setSearchTerm, setStatusFilter, setTasks } from './tasks.actions';

export const tasksFeatureKey = 'tasks';

export type StatusFilter = 'all' | TaskItem['status'];

export type TasksState = {
  tasks: TaskItem[];
  filteredTasks: TaskItem[];
  statusFilter: StatusFilter;
  searchTerm: string;
  loading: boolean;
  errorMessage: string;
};

const initialState: TasksState = {
  tasks: [],
  filteredTasks: [],
  statusFilter: 'all',
  searchTerm: '',
  loading: false,
  errorMessage: ''
};

export const tasksReducer = createReducer(
  initialState,
  on(setTasks, (state, {tasks}) => ({...state, tasks})),
  // 已提交的新任务属于业务数据，所以进入 Store。
  // A submitted task is business data, so it belongs in the Store.
  on(addTask, (state, {task}) => ({...state, tasks: [...state.tasks, task], filteredTasks: [...state.filteredTasks, task]})),
  on(setFilteredTasks, (state, {filteredTasks}) => ({...state, filteredTasks})),
  on(setStatusFilter, (state, {statusFilter}) => ({...state, statusFilter})),
  on(setSearchTerm, (state, {searchTerm}) => ({...state, searchTerm})),
  on(setLoading, (state, {loading}) => ({...state, loading})),
  on(setErrorMessage, (state, {errorMessage}) => ({...state, errorMessage})),
  // 当搜索开始时，Store 进入 loading 状态，并清空旧错误。
  // When a search starts, the Store enters loading state and clears the old error.
  on(searchTasks, (state) => ({...state, loading: true, errorMessage: ''})),
  // 当搜索成功时，Reducer 只负责把结果写入 state，不负责发请求。
  // When a search succeeds, the reducer only stores the result; it never performs the request.
  on(searchTasksSuccess, (state, {filteredTasks}) => ({...state, filteredTasks, loading: false})),
  // 当搜索失败时，清空当前列表并保存错误信息，让 UI 通过 selector 自动更新。
  // When a search fails, clear the current list and save the error so the UI updates through selectors.
  on(searchTasksFailure, (state, {errorMessage}) => ({...state, filteredTasks: [], loading: false, errorMessage}))
);

const selectTasksState = createFeatureSelector<TasksState>(tasksFeatureKey);

export const selectTasks = createSelector(selectTasksState, (state) => state.tasks);
export const selectFilteredTasks = createSelector(selectTasksState, (state) => state.filteredTasks);
export const selectStatusFilter = createSelector(selectTasksState, (state) => state.statusFilter);
export const selectSearchTerm = createSelector(selectTasksState, (state) => state.searchTerm);
export const selectLoading = createSelector(selectTasksState, (state) => state.loading);
export const selectErrorMessage = createSelector(selectTasksState, (state) => state.errorMessage);
export const selectDoneCount = createSelector(selectTasks, (tasks) => tasks.filter((task) => task.status === 'done').length);
export const selectOpenCount = createSelector(selectTasks, (tasks) => tasks.length - tasks.filter((task) => task.status === 'done').length);
