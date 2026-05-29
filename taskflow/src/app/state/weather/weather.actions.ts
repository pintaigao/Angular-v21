import { createAction, props } from '@ngrx/store';
import { WeatherReport } from './weather.reducer';

// loadWeather 表示“用户选择了一个城市，需要开始异步加载天气”。
// loadWeather means “the user selected a city, so start async weather loading.”
export const loadWeather = createAction('[Weather] Load Weather', props<{city: string}>());

// loadWeatherSuccess 表示“天气请求成功，结果进入 Store”。
// loadWeatherSuccess means “the weather request succeeded, and the result goes into the Store.”
export const loadWeatherSuccess = createAction('[Weather] Load Weather Success', props<{report: WeatherReport}>());

// loadWeatherFailure 表示“天气请求失败，错误进入 Store”。
// loadWeatherFailure means “the weather request failed, and the error goes into the Store.”
export const loadWeatherFailure = createAction('[Weather] Load Weather Failure', props<{errorMessage: string}>());
