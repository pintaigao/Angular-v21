import { Component, computed, effect, Signal } from '@angular/core';
import { NgForOf, NgIf } from '@angular/common';
import { TaskItem, TasksService } from './tasks.service';
import { Observable } from 'rxjs';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { addTask as addTaskAction, setSearchTerm, setStatusFilter, setTasks } from '../../state/tasks/tasks.actions';
import { selectErrorMessage, selectFilteredTasks, selectLoading, selectSearchTerm, selectStatusFilter, selectTasks, StatusFilter } from '../../state/tasks/tasks.reducer';
import { AddTaskFormComponent, NewTaskFormValue } from '../../components/add-task-form/add-task-form';

type PersistedFilters = {
  statusFilter: StatusFilter;
  searchTerm: string;
};

const FILTER_STORAGE_KEY = 'taskflow.tasks.filters';

@Component({
  selector: 'app-tasks-page',
  templateUrl: './tasks-page.html',
  imports: [NgIf, AddTaskFormComponent, NgForOf],
  styleUrl: './tasks-page.scss'
})
export class TasksPageComponent {
  // 用 Signal 的目的：以前是你“手动维护一致性”；现在是“声明依赖，让框架自动维护一致性”。
  // Before, you manually maintained consistency; now you declare dependencies and Angular maintains consistency for you.
  // signal 是 Angular 给“本地状态”提供的响应式原语：状态变化可追踪、依赖可自动收集、派生值可缓存。
  // signal is Angular’s reactive primitive for local state: changes are trackable, dependencies are auto-tracked, and derived values are cached.
  protected readonly tasks: Signal<TaskItem[]>;
  protected readonly tasks$: Observable<TaskItem[]>;
  protected readonly filteredTasks: Signal<TaskItem[]>;
  // statusFilter 和 searchTerm 是用户输入状态。statusFilter and searchTerm are user-input states.
  // setStatusFilter / setSearchTerm 只负责改 signal。setStatusFilter / setSearchTerm only update signals.
  protected readonly statusFilter: Signal<StatusFilter>;
  protected readonly searchTerm: Signal<string>;
  protected readonly loading: Signal<boolean>;
  protected readonly errorMessage: Signal<string>;
  protected addTaskFormCollapsed = false;

  protected readonly statusOptions: ReadonlyArray<{ key: StatusFilter; label: string }> = [
    {key: 'all', label: 'All'},
    {key: 'todo', label: 'Todo'},
    {key: 'doing', label: 'Doing'},
    {key: 'done', label: 'Done'}
  ];

  // 派生字段, Derived fields (filter/count/total)
  protected readonly totalCount = computed(() => this.tasks().length);
  protected readonly doneCount = computed(() => this.tasks().filter((task) => task.status === 'done').length);
  protected readonly openCount = computed(() => this.totalCount() - this.doneCount());

  constructor(
    private readonly tasksService: TasksService,
    private readonly store: Store
  ) {
    // toSignal(...) 是反方向桥接：
    // toSignal(...) is the bridge in the opposite direction:
    //
    // 输入是 Observable<T>，输出是 Signal<T>。
    // Input is Observable<T>, output is Signal<T>.
    // 方案 1：保留 Observable，在模板里用 async pipe。
    // Option 1: Keep it as an Observable and use async pipe in the template.
    this.tasks$ = this.store.select(selectTasks);
    this.tasks = toSignal(this.store.select(selectTasks), {initialValue: []});
    this.filteredTasks = toSignal(this.store.select(selectFilteredTasks), {initialValue: []});
    this.statusFilter = toSignal(this.store.select(selectStatusFilter), {initialValue: 'all'});
    this.searchTerm = toSignal(this.store.select(selectSearchTerm), {initialValue: ''});
    this.loading = toSignal(this.store.select(selectLoading), {initialValue: false});
    this.errorMessage = toSignal(this.store.select(selectErrorMessage), {initialValue: ''});

    this.restoreFilters();

    this.tasksService.getTasks().pipe(takeUntilDestroyed()).subscribe((tasks) => {
      this.store.dispatch(setTasks({tasks}));
    });

    // effect 不是直接替代 ngOnInit，而是替代“依赖状态变化时要反复手动触发的副作用代码”。
    // Not exactly. effect does not directly replace ngOnInit; it replaces manual side-effect code that should rerun whenever dependent state changes.
    // effect(() => localStorage.setItem(...)) 是“状态变化后自动持久化”，这部分以前常要在每个 setter 里手写。
    // effect(() => localStorage.setItem(...)) is “auto-persist on state change,” which previously had to be manually written in every setter.
    effect(() => {
      if (typeof localStorage === 'undefined') {
        return;
      }

      const data: PersistedFilters = {
        statusFilter: this.statusFilter(),
        searchTerm: this.searchTerm()
      };

      localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(data));
    });
  }

  protected setStatusFilter(filter: StatusFilter): void {
    // 中文解释：
    // 当 Store 里的 statusFilter 更新后，store.select(selectStatusFilter) 会发出新值。toSignal 收到新值后会更新 statusFilter 这个 Signal。模板里读取了 statusFilter()，所以 Angular 知道这个地方依赖它，于是重新渲染按钮的 active 状态。
    // English explanation:
    // When statusFilter changes in the Store, store.select(selectStatusFilter) emits the new value. toSignal receives that value and updates the statusFilter Signal. Since the template reads statusFilter(), Angular knows the template depends on it and re-renders the active button state.
    // 点击 filter 后，页面不是等某个函数“return”。它是通过 dispatch → reducer → selector → toSignal → template 这条响应式链路自动更新。
    this.store.dispatch(setStatusFilter({statusFilter: filter}));
  }

  // 旧的方式
  // setStatusFilter(filter: StatusFilter): void {
  //   this.statusFilter = filter;
  //   this.filteredTasks = this.tasks.filter(...);
  // }

  protected setSearchTerm(value: string): void {
    this.store.dispatch(setSearchTerm({searchTerm: value}));
  }

  protected addTask(value: NewTaskFormValue): void {
    // 父组件负责把“合法表单值”转换成真正的业务对象，再送进 Store。
    // The parent converts valid form values into real business data, then sends it to the Store.
    const title = value.title.trim();
    if (!title) { return }

    const nextId = this.tasks().length === 0 ? 1 : Math.max(...this.tasks().map((task) => task.id)) + 1;

    this.store.dispatch(addTaskAction({
      task: {
        id: nextId,
        title,
        status: 'todo',
        priority: value.priority
      }
    }));
  }

  protected handleLegacySubmit(value: NewTaskFormValue): void {
    // 这个 handler 只用于演示旧式 @Output() + EventEmitter 仍能被父组件监听。
    // This handler only demonstrates that legacy @Output() + EventEmitter can still be listened to by the parent.
    console.log('Legacy submit event:', value);
  }

  private restoreFilters(): void {
    if (typeof localStorage === 'undefined') { return }

    const raw = localStorage.getItem(FILTER_STORAGE_KEY);
    if (!raw) { return }

    try {
      const parsed = JSON.parse(raw) as Partial<PersistedFilters>;

      if (this.isStatusFilter(parsed.statusFilter)) {
        this.store.dispatch(setStatusFilter({statusFilter: parsed.statusFilter}));
      }

      if (typeof parsed.searchTerm === 'string') {
        this.store.dispatch(setSearchTerm({searchTerm: parsed.searchTerm}));
      }
    } catch {
      localStorage.removeItem(FILTER_STORAGE_KEY);
    }
  }

  private isStatusFilter(value: unknown): value is StatusFilter {
    return value === 'all' || value === 'todo' || value === 'doing' || value === 'done';
  }

  trackByKey(index: number, option: { key: string }) {
    return option.key;
  }

  // - 页面刚初始化时，立刻发出当前 searchTerm
  // - 之后用户继续输入时，等 250ms 再发出新的 searchTerm
  // - 发出的值统一 trim + lowercase
  // - 如果值没变，就不要重复发
  // private createFilteredTasksStream(): Observable<TaskItem[]> {
  //   // merge(...)：把多个输入流合成一个流。// merge(...): combine multiple input streams into one stream.
  //   // 3. 为什么要 merge？ / Why use merge? 因为这里需要把两种来源合并成一个统一的 query 流：A. 初始化时立刻来的 query B. 后续输入变化时来的 query
  //   // 谁有新值，就把谁的新值往下游发 whichever source emits a value, forward that value downstream
  //   const searchQuery$ = merge(
  //     // 它们不是“互相依赖”，而是“同一种数据的两个来源”。
  //     // They are not dependent on each other; they are two sources of the same kind of data.
  //     // 可以拆成两条流看。
  //     // 1. 第一条流：立即发出初始值 / First stream: emit the initial value immediately
  //     // this.searchTerm() 是一个 Signal，直接读取会得到当前值，比如 '' 或从 localStorage 恢复出来的 'shell'。
  //     // of(...) 的作用是把这个“当前普通值”包装成一个 Observable，让它可以参与后面的 RxJS 流。
  //     of(this.searchTerm().trim().toLowerCase()),
  //     // 2. 第二条流：监听之后的变化 / Second stream: listen to later changes
  //     // 这条流负责“以后用户继续输入时”的变化。// This stream handles “future changes when the user keeps typing.”
  //     toObservable(this.searchTerm).pipe(
  //       // 之后用户继续输入时，等 250ms 再发出新的 searchTerm
  //       debounceTime(250),
  //       map((value) => value.trim().toLowerCase())
  //     )
  //   ).pipe(distinctUntilChanged());
  //   // 如果前后两次标准化后的 query 一样，就不要继续往下发。If the normalized query is the same as the previous one, do not emit it again.
  //   const status$ = merge(
  //     of(this.statusFilter()), // this.statusFilter() is reading the current value of the Signal.
  //     toObservable(this.statusFilter) // 因为 toObservable 需要接收的是一个 Signal，这样它才能监听它未来的变化。 Signal<StatusFilter>
  //   ).pipe(distinctUntilChanged());
  //   return combineLatest([searchQuery$, status$]).pipe(
  //     // switchMap(...)：把“一个输入值”映射成“一个新的内部流”，并自动取消旧内部流。// switchMap(...): map each input value to a new inner stream, and auto-cancel previous inner streams.
  //     // switchMap 的核心：只保留最新的一次异步任务，旧的自动取消。// Core idea of switchMap: keep only the latest async task, cancel previous ones automatically.
  //     // 什么时候用 switchMap：// When to use switchMap:
  //     // 你只关心“最新结果”（搜索框、筛选、路由参数变化后重新查数据）。
  //     // You only care about the “latest result” (search box, filters, route-param-driven reload).
  //     // 旧请求回来会误覆盖新结果时。
  //     // Older responses might incorrectly override newer results.
  //     // 一个时间线例子：Timeline example:
  //     // 输入 rxjs -> 请求 A 发出（慢）。
  //     // Type rxjs -> request A starts (slow).
  //     // 立刻输入 signals -> 请求 B 发出。
  //     // Immediately type signals -> request B starts.
  //     // switchMap 会取消 A，只保留 B。
  //     // switchMap cancels A and keeps B.
  //     // 所以最后页面显示 signals 结果。
  //     // So final UI shows signals result.
  //     switchMap(([query, status]) => {
  //       this.store.dispatch(setLoading({loading: true}));
  //       this.store.dispatch(setErrorMessage({errorMessage: ''}));
  //       // 第一次：
  //       // combineLatest 发出 ['', 'all']
  //       // switchMap 订阅 searchTasks('', 'all')   // 内层 Observable A
  //       // 第二次：
  //       // combineLatest 发出 ['', 'done']
  //       // switchMap 取消 A
  //       // switchMap 改为订阅 searchTasks('', 'done') // 内层 Observable B
  //       // 第三次：
  //       // combineLatest 发出 ['rxjs', 'done']
  //       // switchMap 取消 B
  //       // switchMap 改为订阅 searchTasks('rxjs', 'done') // 内层 Observable C
  //       // switchMap((term) => this.http.get(`/api/search?q=${term}`)) always call and get the latest
  //       return this.tasksService.searchTasks(query, status).pipe(
  //         catchError(() => {
  //           this.store.dispatch(setErrorMessage({errorMessage: 'Failed to load tasks.'}));
  //           return of([]);
  //         }),
  //         finalize(() => {
  //           this.store.dispatch(setLoading({loading: false}));
  //         })
  //       );
  //     })
  //   );
}
