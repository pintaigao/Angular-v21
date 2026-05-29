import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { WeatherMessageService } from './weather-message.service';
import { map, switchMap, tap } from 'rxjs/operators';
import { timer } from 'rxjs';

@Component({
  selector: 'app-weather-message-viewer',
  template: `
    <p>Message: {{ latestMessage() || 'No message yet' }}</p>
    <p>Message: {{ messageService.message || 'No static message yet' }}</p>
  `
})
export class WeatherMessageViewerComponent {
  public latestMessage = signal('');
  public messageService: WeatherMessageService;

  constructor(messageService: WeatherMessageService) {
    // 1. 直接在service 里面弄
    this.messageService = messageService;
    // 2. 通过 event flow (message$ is asObservable())
    messageService.message$
      .pipe( // pipe(...) = 中间处理规则
        // 中文：每次收到 message，立刻显示到页面。
        // English: Whenever a message arrives, show it immediately.
        tap((message) => this.latestMessage.set(message)),
        // 中文：为当前 message 开一个 750ms timer；如果新 message 来了，旧 timer 会被取消。
        // English: Start a 750ms timer for the current message; if a new message arrives, the old timer is cancelled.
        // 如果没有.pipe(map(() => message)))， timer 后会返回 0，如果还想保留 message，就要加.pipe(map(() => message)) 返回原来的 message
        switchMap((message) => timer(750).pipe(map(() => message))),
        // 中文：组件销毁时自动取消订阅，避免内存泄漏。
        // English: Automatically unsubscribe when the component is destroyed to avoid memory leaks.
        takeUntilDestroyed()
      )
      .subscribe((message) => { //= 最终消费结果
        console.log(message);
        // 中文：最新 message 已经显示满 750ms，清空它。
        // English: The latest message has been visible for 750ms, so clear it.
        this.latestMessage.set('');
      });
  }

  protected readonly WeatherMessageService = WeatherMessageService;
}
