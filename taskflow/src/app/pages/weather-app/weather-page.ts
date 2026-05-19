import { Component, computed, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { WeatherMessageSenderComponent } from './weather-message-sender';
import { WeatherMessageViewerComponent } from './weather-message-viewer';

@Component({
  selector: 'app-weather-app',
  imports: [WeatherMessageSenderComponent, WeatherMessageViewerComponent],
  templateUrl: './weather-page.html'
})
export class RxjsLabPageComponent {
  // signal 是现代 Angular 的本地响应式状态原语。
  // signal is the local reactive state primitive in modern Angular.
  public city = signal('Chicago');
  public citySummary = computed(() => `Searching weather for ${this.city()}`);
  public cityEvents = signal<string[]>([]);

  private cityInput$ = new Subject<string>(); // 适合后面要加时间处理、过滤、取消请求、组合多个来源

  constructor() {
    // 订阅流 * 订阅 Subject，监听之后发进来的搜索词。
    this.cityInput$.pipe(debounceTime(250), takeUntilDestroyed()).subscribe((value) => {
      this.cityEvents.update((events) => [`Typed: ${value}`, ...events]);
    });
  }

  public setCity(value: string): void {
    this.city.set(value);
    // this.cityEvents.update((events) => [`Typed: ${value}`, ...events]);
    this.cityInput$.next(value); // 把输入事件送进 RxJS 流，因为后面我们要对“输入事件流”做处理，debounceTime distinctUntilChanged switchMap
  }
}
