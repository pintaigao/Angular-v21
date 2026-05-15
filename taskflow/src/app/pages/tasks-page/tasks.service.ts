import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

export type TaskItem = {
  id: number;
  title: string;
  status: 'todo' | 'doing' | 'done';
  priority: 'low' | 'medium' | 'high';
};

@Injectable({providedIn: 'root'})
export class TasksService {

  // 用 Observable 的真正理由是：这条数据链未来会变成“异步 + 可取消 + 可组合”。
  // The real reason we use Observable here is that this data flow will become “async + cancellable + composable.”
  getTasks(): Observable<TaskItem[]> {
    // 把普通值包装成 Observable
    return of([
      {id: 1, title: 'Build app shell', status: 'done', priority: 'medium'},
      {id: 2, title: 'Prepare Signals state model', status: 'todo', priority: 'high'},
      {id: 3, title: 'Add RxJS search stream', status: 'todo', priority: 'high'},
      {id: 4, title: 'Integrate NgRx store', status: 'todo', priority: 'medium'}
    ]);
  }

  searchTasks(query: string, status: 'all' | TaskItem['status']): Observable<TaskItem[]> {
    // pipe 可以理解成“流水线”。// pipe is a “pipeline.”
    // 你把一个 Observable 放进 pipe(...)，再按顺序套一组操作符，每个操作符都处理上一步的结果。// You pass an Observable into pipe(...), then apply operators in sequence; each operator processes the previous output.
    return this.getTasks().pipe(
      // rxjs map: maps each emitted value in a stream, producing a new stream.
      map((tasks) =>
        tasks.filter((task) => {
          const normalizedQuery = query.trim().toLowerCase();
          const matchesStatus = status === 'all' || task.status === status;
          const matchesQuery = normalizedQuery.length === 0 || task.title.toLowerCase().includes(normalizedQuery);
          return matchesStatus && matchesQuery;
        })
      )
    );
  }
}
