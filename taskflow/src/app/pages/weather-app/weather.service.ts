import { Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { WeatherReport } from '../../state/weather/weather.reducer';

@Injectable({providedIn: 'root'})
export class WeatherService {
  private reports: Record<string, WeatherReport> = {
    Austin: {city: 'Austin', condition: 'Sunny', temperature: 86},
    Seattle: {city: 'Seattle', condition: 'Cloudy', temperature: 58},
    Miami: {city: 'Miami', condition: 'Storm watch', temperature: 82},
    Chicago: {city: 'Chicago', condition: 'Windy', temperature: 64}
  };

  // 模拟 API 请求；真实项目里这里会换成 HttpClient.get(...)。
  // Simulate an API request; in a real app this would become HttpClient.get(...).
  public searchWeather(city: string): Observable<WeatherReport> {
    const report = this.reports[city] ?? {
      city,
      condition: 'Unknown',
      temperature: 70
    };

    return of(report).pipe(delay(500));
  }
}
