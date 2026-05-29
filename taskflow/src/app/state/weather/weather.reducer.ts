import { createAction, createFeatureSelector, createReducer, createSelector, on, props } from '@ngrx/store';
import { loadWeather, loadWeatherFailure, loadWeatherSuccess } from './weather.actions';

export type WeatherReport = {
  city: string;
  condition: string;
  temperature: number;
};

export type WeatherState = {
  report: WeatherReport | null;
  loading: boolean;
  errorMessage: string;
};

const initialState: WeatherState = {
  report: null,
  loading: false,
  errorMessage: ''
};

// 保存 report / loading / error
// dispatch(action)
// -> reducer(state, action)
// -> new state
// -> selector 选数据
// -> Angular component 通过 store.select(...) 或 toSignal(...) 拿数据
// Reducer 只能做同步、纯函数状态更新：
export const weatherReducer = createReducer(
  initialState,
  on(loadWeather, (state) => ({...state, loading: true, errorMessage: ''})),
  on(loadWeatherSuccess, (state, {report}) => ({...state, report, loading: false})),
  on(loadWeatherFailure, (state, {errorMessage}) => ({...state, loading: false, errorMessage}))
);

// 通过app.config 里面的provideStore -> 'weather': weatherReducer 获得 state
export const selectWeatherState = createFeatureSelector<WeatherState>('weather');
export const selectWeatherReport = createSelector(selectWeatherState, (state) => state.report);
