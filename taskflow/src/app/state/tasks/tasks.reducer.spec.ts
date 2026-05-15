import { TaskItem } from '../../pages/tasks-page/tasks.service';
import { addTask, searchTasks, searchTasksFailure, searchTasksSuccess, setSearchTerm, setStatusFilter, setTasks } from './tasks.actions';
import { selectDoneCount, selectFilteredTasks, selectOpenCount, selectSearchTerm, selectStatusFilter, selectTasks, tasksFeatureKey, tasksReducer } from './tasks.reducer';

describe('tasksReducer', () => {
  const mockTasks: TaskItem[] = [
    {id: 1, title: 'Build app shell', status: 'done', priority: 'medium'},
    {id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'}
  ];

  it('stores tasks and filters with actions', () => {
    let state = tasksReducer(undefined, setTasks({tasks: mockTasks}));
    state = tasksReducer(state, setStatusFilter({statusFilter: 'doing'}));
    state = tasksReducer(state, setSearchTerm({searchTerm: 'signals'}));
    state = tasksReducer(state, searchTasks({query: 'signals', status: 'doing'}));
    state = tasksReducer(state, searchTasksSuccess({filteredTasks: [mockTasks[1]]}));

    expect(state.tasks).toEqual(mockTasks);
    expect(state.filteredTasks).toEqual([mockTasks[1]]);
    expect(state.statusFilter).toBe('doing');
    expect(state.searchTerm).toBe('signals');
    expect(state.loading).toBe(false);
  });

  it('clears the current result and stores an error when search fails', () => {
    let state = tasksReducer(undefined, searchTasksSuccess({filteredTasks: [mockTasks[1]]}));
    state = tasksReducer(state, searchTasksFailure({errorMessage: 'Failed to load tasks.'}));

    expect(state.filteredTasks).toEqual([]);
    expect(state.errorMessage).toBe('Failed to load tasks.');
  });

  it('adds a new task into the task list', () => {
    const newTask: TaskItem = {id: 3, title: 'Write action reducer', status: 'todo', priority: 'high'};

    const state = tasksReducer(
      {tasks: mockTasks, filteredTasks: mockTasks, statusFilter: 'all', searchTerm: '', loading: false, errorMessage: ''},
      addTask({task: newTask})
    );

    expect(state.tasks).toEqual([...mockTasks, newTask]);
    expect(state.filteredTasks).toEqual([...mockTasks, newTask]);
  });
});

describe('tasks selectors', () => {
  const rootState = {
    [tasksFeatureKey]: {
      tasks: [
        {id: 1, title: 'Build app shell', status: 'done', priority: 'medium'},
        {id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'}
      ],
      filteredTasks: [{id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'}],
      statusFilter: 'todo',
      searchTerm: 'signals',
      loading: false,
      errorMessage: ''
    }
  };

  it('selects slice values and counts', () => {
    expect(selectTasks(rootState as any).length).toBe(2);
    expect(selectFilteredTasks(rootState as any).length).toBe(1);
    expect(selectStatusFilter(rootState as any)).toBe('todo');
    expect(selectSearchTerm(rootState as any)).toBe('signals');
    expect(selectDoneCount(rootState as any)).toBe(1);
    expect(selectOpenCount(rootState as any)).toBe(1);
  });
});
