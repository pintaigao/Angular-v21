import { TestBed } from '@angular/core/testing';
import { TasksPageComponent } from './tasks-page';
import { TasksService } from './tasks.service';
import { of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';
import { TasksEffects } from '../../state/tasks/tasks.effects';
import { tasksFeatureKey, tasksReducer } from '../../state/tasks/tasks.reducer';

const FILTER_STORAGE_KEY = 'taskflow.tasks.filters';
const storage = new Map<string, string>();
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const localStorageMock = {
  getItem(key: string): string | null {
    return storage.has(key) ? storage.get(key)! : null;
  },
  setItem(key: string, value: string): void {
    storage.set(key, value);
  },
  removeItem(key: string): void {
    storage.delete(key);
  },
  clear(): void {
    storage.clear();
  }
};

describe('TasksPageComponent', () => {
  beforeEach(async () => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: localStorageMock,
      configurable: true
    });
    localStorageMock.clear();

    await TestBed.configureTestingModule({
      imports: [TasksPageComponent],
      providers: [
        provideStore({
          [tasksFeatureKey]: tasksReducer
        }),
        provideEffects(TasksEffects)
      ]
    }).compileComponents();
  });

  it('shows computed summary values from local state', () => {
    const fixture = TestBed.createComponent(TasksPageComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Total: 4');
    expect(root.textContent).toContain('Done: 1');
    expect(root.textContent).toContain('Open: 3');
  });

  it('filters tasks by status', () => {
    const fixture = TestBed.createComponent(TasksPageComponent);
    const component = fixture.componentInstance as any;

    component.setStatusFilter('done');
    fixture.detectChanges();

    const taskTitles = Array.from(fixture.nativeElement.querySelectorAll('.task-card h3')).map((node) =>
      (node as HTMLElement).textContent?.trim()
    );
    expect(taskTitles).toEqual(['Build app shell']);
  });

  it('does not apply search filter before debounce delay', () => {
    const fixture = TestBed.createComponent(TasksPageComponent);
    const component = fixture.componentInstance as any;

    component.setSearchTerm('rxjs');
    fixture.detectChanges();

    const taskTitles = Array.from(fixture.nativeElement.querySelectorAll('.task-card h3')).map((node) =>
      (node as HTMLElement).textContent?.trim()
    );
    expect(taskTitles).toEqual([
      'Build app shell',
      'Prepare Signals state model',
      'Add RxJS search stream',
      'Integrate NgRx store'
    ]);
  });

  it('applies search filter after debounce delay', async () => {
    const fixture = TestBed.createComponent(TasksPageComponent);
    const component = fixture.componentInstance as any;

    component.setSearchTerm('rxjs');
    await sleep(300);
    fixture.detectChanges();

    const taskTitles = Array.from(fixture.nativeElement.querySelectorAll('.task-card h3')).map((node) =>
      (node as HTMLElement).textContent?.trim()
    );
    expect(taskTitles).toEqual(['Add RxJS search stream']);
  });

  it('keeps latest search result when previous request resolves later', async () => {
    const calls: string[] = [];

    TestBed.overrideProvider(TasksService, {
      useValue: {
        getTasks: () =>
          of([
            {id: 1, title: 'Build app shell', status: 'done', priority: 'medium'},
            {id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'},
            {id: 3, title: 'Add RxJS search stream', status: 'todo', priority: 'high'},
            {id: 4, title: 'Integrate NgRx store', status: 'todo', priority: 'medium'}
          ]),
        searchTasks: (query: string) => {
          calls.push(query);

          if (query === 'rxjs') {
            return of([{id: 3, title: 'Add RxJS search stream', status: 'todo', priority: 'high'}]).pipe(delay(450));
          }

          if (query === 'signals') {
            return of([{id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'}]).pipe(delay(120));
          }

          return of([
            {id: 1, title: 'Build app shell', status: 'done', priority: 'medium'},
            {id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'},
            {id: 3, title: 'Add RxJS search stream', status: 'todo', priority: 'high'},
            {id: 4, title: 'Integrate NgRx store', status: 'todo', priority: 'medium'}
          ]);
        }
      }
    });

    const fixture = TestBed.createComponent(TasksPageComponent);
    const component = fixture.componentInstance as any;

    component.setSearchTerm('rxjs');
    await sleep(300);
    component.setSearchTerm('signals');
    await sleep(700);
    fixture.detectChanges();

    const taskTitles = Array.from(fixture.nativeElement.querySelectorAll('.task-card h3')).map((node) =>
      (node as HTMLElement).textContent?.trim()
    );

    expect(calls).toContain('rxjs');
    expect(calls).toContain('signals');
    expect(taskTitles).toEqual(['Prepare Signals state model']);
  });

  it('shows loading state while search request is in flight', async () => {
    TestBed.overrideProvider(TasksService, {
      useValue: {
        getTasks: () =>
          of([
            {id: 1, title: 'Build app shell', status: 'done', priority: 'medium'},
            {id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'}
          ]),
        searchTasks: () =>
          of([
            {id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'}
          ]).pipe(delay(250))
      }
    });

    const fixture = TestBed.createComponent(TasksPageComponent);
    fixture.detectChanges();

    let loadingNode = fixture.nativeElement.querySelector('.loading-status') as HTMLElement | null;
    expect(loadingNode?.textContent).toContain('Loading tasks');

    await sleep(320);
    fixture.detectChanges();

    loadingNode = fixture.nativeElement.querySelector('.loading-status') as HTMLElement | null;
    expect(loadingNode).toBeNull();
  });

  it('shows error state when search request fails', async () => {
    TestBed.overrideProvider(TasksService, {
      useValue: {
        getTasks: () => of([]),
        searchTasks: () => throwError(() => new Error('search failed'))
      }
    });

    const fixture = TestBed.createComponent(TasksPageComponent);
    fixture.detectChanges();
    await sleep(40);
    fixture.detectChanges();

    const errorNode = fixture.nativeElement.querySelector('.error-status') as HTMLElement | null;
    expect(errorNode?.textContent).toContain('Failed to load tasks');
  });

  it('restores filters from localStorage on init', () => {
    localStorage.setItem(
      FILTER_STORAGE_KEY,
      JSON.stringify({
        statusFilter: 'done',
        searchTerm: 'shell'
      })
    );

    const fixture = TestBed.createComponent(TasksPageComponent);
    fixture.detectChanges();

    const activeFilter = fixture.nativeElement.querySelector('.filter-btn.active') as HTMLElement;
    const searchInput = fixture.nativeElement.querySelector('.search-input') as HTMLInputElement;
    const taskTitles = Array.from(fixture.nativeElement.querySelectorAll('.task-card h3')).map((node) =>
      (node as HTMLElement).textContent?.trim()
    );

    expect(activeFilter.textContent?.trim()).toBe('Done');
    expect(searchInput.value).toBe('shell');
    expect(taskTitles).toEqual(['Build app shell']);
  });

  it('persists filters to localStorage when state changes', () => {
    const fixture = TestBed.createComponent(TasksPageComponent);
    const component = fixture.componentInstance as any;

    component.setStatusFilter('doing');
    component.setSearchTerm('signals');
    fixture.detectChanges();

    expect(localStorage.getItem(FILTER_STORAGE_KEY)).toBe(
      JSON.stringify({
        statusFilter: 'doing',
        searchTerm: 'signals'
      })
    );
  });

  it('loads task list from TasksService observable source', () => {
    TestBed.overrideProvider(TasksService, {
      useValue: {
        getTasks: () =>
          of([
            {id: 11, title: 'Service task alpha', status: 'done', priority: 'low'},
            {id: 12, title: 'Service task beta', status: 'todo', priority: 'high'}
          ]),
        searchTasks: () =>
          of([
            {id: 11, title: 'Service task alpha', status: 'done', priority: 'low'},
            {id: 12, title: 'Service task beta', status: 'todo', priority: 'high'}
          ])
      }
    });

    const fixture = TestBed.createComponent(TasksPageComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const taskTitles = Array.from(root.querySelectorAll('.task-card h3')).map((node) =>
      (node as HTMLElement).textContent?.trim()
    );

    expect(root.textContent).toContain('Total: 2');
    expect(root.textContent).toContain('Done: 1');
    expect(root.textContent).toContain('Open: 1');
    expect(taskTitles).toEqual(['Service task alpha', 'Service task beta']);
  });

  it('adds a todo task from submitted form data', () => {
    const fixture = TestBed.createComponent(TasksPageComponent);
    const component = fixture.componentInstance as any;

    component.addTask({
      title: 'Review store flow',
      priority: 'high'
    });
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const taskTitles = Array.from(root.querySelectorAll('.task-card h3')).map((node) =>
      (node as HTMLElement).textContent?.trim()
    );

    expect(taskTitles).toContain('Review store flow');
    expect(root.textContent).toContain('Total: 5');
  });
});
