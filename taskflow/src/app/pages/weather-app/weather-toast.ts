import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { concat, of, timer } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { WeatherMessageService } from './weather-message.service';

@Component({
  selector: 'app-weather-toast',
  template: `
    @if (message()) {
      <div class="weather-toast">
        <strong>Weather notice</strong>
        <span>{{ message() }}</span>
      </div>
    }
  `
})
export class WeatherToastComponent {
  // 通过 message link with WeatherMessageService.msssage$
  public message = signal('');

  // 订阅跨组件消息事件；每条新消息都会显示 Toast，并重置隐藏倒计时。
  // Subscribe to cross-component message events; each new message shows the Toast and restarts the hide timer.
  constructor(messageService: WeatherMessageService) {
    messageService.message$.pipe(
      switchMap((message) => concat(
        of(message),
        timer(3000).pipe(map(() => ''))
      )),
      takeUntilDestroyed()
    ).subscribe((message) => {
      this.message.set(message);
    });
  }
}
