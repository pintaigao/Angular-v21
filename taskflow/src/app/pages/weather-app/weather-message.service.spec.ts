import { TestBed } from '@angular/core/testing';
import { WeatherMessageService } from './weather-message.service';

describe('WeatherMessageService', () => {
  it('broadcasts messages to subscribers', () => {
    const service = TestBed.inject(WeatherMessageService);
    const messages: string[] = [];

    service.message$.subscribe((message) => messages.push(message));
    service.sendMessage('Weather alert');

    expect(messages).toEqual(['Weather alert']);
  });
});
