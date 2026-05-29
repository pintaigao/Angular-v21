import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { delay, of, Subject } from 'rxjs';
import { mergeMap, switchMap } from 'rxjs/operators';

type DemoRequest = {
  label: string;
  delayMs: number;
};

@Component({
  selector: 'app-senior-rxjs-page',
  templateUrl: './senior-rxjs-page.html'
})
export class SeniorRxjsPageComponent {
  public switchMapResults = signal<string[]>([]);
  public mergeMapResults = signal<string[]>([]);

  private switchRequest$ = new Subject<DemoRequest>();
  private mergeRequest$ = new Subject<DemoRequest>();

  constructor() {
    // switchMap: 新请求进来会取消旧请求；适合搜索、筛选、路由参数加载。
    // switchMap: a new request cancels the old request; good for search, filters, route-param loading.
    this.switchRequest$.pipe(
      switchMap((request) => this.fakeRequest(request))
    ).pipe(takeUntilDestroyed()).subscribe((result) => {
      this.switchMapResults.update((results) => [result, ...results]);
    });

    // mergeMap: 新旧请求都会继续跑；适合每个任务都必须完成的场景。
    // mergeMap: old and new requests all keep running; good when every task must complete.
    this.mergeRequest$.pipe(
      mergeMap((request) => this.fakeRequest(request))
    ).pipe(takeUntilDestroyed()).subscribe((result) => {
      this.mergeMapResults.update((results) => [result, ...results]);
    });
  }

  public runDemo(): void {
    this.switchMapResults.set([]);
    this.mergeMapResults.set([]);

    const requests: DemoRequest[] = [
      {label: 'A slow request', delayMs: 900},
      {label: 'B medium request', delayMs: 600},
      {label: 'C fast request', delayMs: 300}
    ];

    requests.forEach((request) => {
      this.switchRequest$.next(request);
      this.mergeRequest$.next(request);
    });
  }

  private fakeRequest(request: DemoRequest) {
    return of(`${request.label} finished after ${request.delayMs}ms`).pipe(delay(request.delayMs));
  }
}
