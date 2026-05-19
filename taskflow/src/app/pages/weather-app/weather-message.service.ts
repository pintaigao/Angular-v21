import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({providedIn: 'root'})
export class WeatherMessageService {
  private messageSubject = new Subject<string>();
  // RxJS 事件流
  public message$ = this.messageSubject.asObservable();
  // 共享 service 状态
  public message = "";

  public sendMessage(message: string): void {
    this.messageSubject.next(message);
  }

  public setMessage(message: string): void {
    this.message = message;
  }
}
