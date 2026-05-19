import { Component } from '@angular/core';
import { WeatherMessageService } from './weather-message.service';

@Component({
  selector: 'app-weather-message-sender',
  template: `
    <button
      class="send-weather-message-btn"
      type="button"
      (click)="send()">
      Send weather message
    </button>
  `
})
export class WeatherMessageSenderComponent {
  constructor(private messageService: WeatherMessageService) {}

  public send(): void {
    this.messageService.sendMessage('Weather message from sender');
    this.messageService.setMessage("Weather message not from event flow")
  }
}
