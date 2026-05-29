import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { WeatherService } from '../../pages/weather-app/weather.service';
import { loadWeather, loadWeatherFailure, loadWeatherSuccess } from './weather.actions';

// NgRx 用 Effect 专门处理异步和副作用：
@Injectable()
export class WeatherEffects {
  private actions$ = inject(Actions);
  private weatherService = inject(WeatherService);

  // Effect 监听 action，用 RxJS 处理异步请求，再把结果转成新的 action。
  // Effect listens to actions, uses RxJS for async work, then maps the result into a new action.
  // input / button
  // -> Subject.next(city)
  // -> RxJS debounce / merge
  // -> dispatch(loadWeather)
  // -> NgRx Effect
  // -> WeatherService
  // -> reducer 更新 Store
  // -> weatherState() 更新页面
  loadWeather$ = createEffect(() =>
    this.actions$.pipe(
      // 只接收 loadWeather 这个 action
      // 其他 action 全部忽略
      ofType(loadWeather),
      // switchMap 不是固定返回 Observable<Action>。
      // 它返回什么，取决于你在里面 return 的那个 inner Observable emit 什么。
      switchMap(({city}) =>
        // 返回 Observable<WeatherReport>
        this.weatherService.searchWeather(city).pipe(
          // map 把它变成 Observable<Action>
          map((report) => loadWeatherSuccess({report})),
          catchError(() => of(loadWeatherFailure({errorMessage: 'Failed to load weather.'})))
        )
      )
    )
  );
}
