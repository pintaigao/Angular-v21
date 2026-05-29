import { AsyncPipe } from '@angular/common';
import { Component, computed, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { merge, Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, map } from 'rxjs/operators';
import { WeatherCityFormComponent } from '../../components/weather-city-form/weather-city-form';
import { loadWeather } from '../../state/weather/weather.actions';
import { selectWeatherReport, selectWeatherState, WeatherReport, WeatherState } from '../../state/weather/weather.reducer';
import { WeatherMessageSenderComponent } from './weather-message-sender';
import { WeatherToastComponent } from './weather-toast';
import { WeatherMessageViewerComponent } from './weather-message-viewer';

@Component({
  selector: 'app-weather-app',
  imports: [AsyncPipe, WeatherCityFormComponent, WeatherMessageSenderComponent, WeatherToastComponent, WeatherMessageViewerComponent],
  templateUrl: './weather-page.html'
})
export class RxjsLabPageComponent {
  // signal 是现代 Angular 的本地响应式状态原语。
  // signal is the local reactive state primitive in modern Angular.
  public city = signal('Chicago');
  public citySummary = computed(() => `Searching weather for ${this.city()}`);
  public cityEvents = signal<string[]>([]);
  public presetCities = ['Austin', 'Seattle', 'Miami'];
  public weatherReport: Signal<WeatherReport | null>;
  public weatherState: Signal<WeatherState>;
  public weatherState$: Observable<WeatherState>;

  private cityInput$ = new Subject<string>(); // 适合后面要加时间处理、过滤、取消请求、组合多个来源
  private presetCity$ = new Subject<string>();

  constructor(private store: Store) {
    this.weatherState$ = this.store.select(selectWeatherState);
    this.weatherReport = toSignal(this.store.select(selectWeatherReport), {initialValue: null});
    this.weatherState = toSignal(this.store.select(selectWeatherState), {requireSync: true});

    // 订阅流 * 订阅 Subject，监听之后发进来的搜索词。
    // debounceTime -> 等用户停下来
    // distinctUntilChanged -> 如果和上一次一样，就跳过
    const typedCity$ = this.cityInput$.pipe(
      debounceTime(250),
      distinctUntilChanged(),
      map((city) => ({city, event: `Typed: ${city}`}))
    );
    const presetCity$ = this.presetCity$.pipe(
      map((city) => ({city, event: `Selected: ${city}`}))
    );
    // merge 谁先发事件，就处理谁
    merge(typedCity$, presetCity$).pipe(takeUntilDestroyed()).subscribe(({city, event}) => {
      this.cityEvents.update((events) => [event, ...events]); // update -> 基于旧值计算新值
      this.store.dispatch(loadWeather({city}));
    });
  }

  public setCity(value: string): void {
    this.city.set(value);
    // this.cityEvents.update((events) => [`Typed: ${value}`, ...events]);
    this.cityInput$.next(value); // 把输入事件送进 RxJS 流，因为后面我们要对“输入事件流”做处理，debounceTime distinctUntilChanged switchMap
  }

  public usePresetCity(city: string): void {
    this.city.set(city);
    this.presetCity$.next(city);
  }

  public submitCity(city: string): void {
    this.city.set(city);
    this.cityEvents.update((events) => [`Submitted normal form: ${city}`, ...events]);
  }

  public recordManualFormChange(event: string): void {
    this.cityEvents.update((events) => [event, ...events]);
  }
}
