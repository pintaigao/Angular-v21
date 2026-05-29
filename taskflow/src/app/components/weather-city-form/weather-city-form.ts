import { Component, EventEmitter, Input, Output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { map, throttleTime } from 'rxjs/operators';

@Component({
  selector: 'app-weather-city-form',
  imports: [ReactiveFormsModule],
  template: `
    <label class="search-field">
      Reactive city input
      <input
        class="search-input"
        type="text"
        [formControl]="cityControl"/>
    </label>

    <form
      class="manual-form"
      [formGroup]="manualWeatherForm"
      (ngSubmit)="submitManualCity()">
      <label class="search-field">
        Normal submit city
        <input
          class="search-input"
          type="text"
          formControlName="city"/>
      </label>

      <label class="search-field">
        Unit
        <select
          class="search-input"
          formControlName="unit">
          <option value="fahrenheit">Fahrenheit</option>
          <option value="celsius">Celsius</option>
        </select>
      </label>

      <button
        class="filter-btn"
        type="submit">
        Submit normal form
      </button>
    </form>
  `
})
export class WeatherCityFormComponent {
  @Input() public set city(value: string) {
    this.cityControl.setValue(value, {emitEvent: false});
  }
  @Output() cityChange = new EventEmitter<string>();
  @Output() citySubmit = new EventEmitter<string>();
  @Output() manualFormChange = new EventEmitter<string>();

  public cityControl = new FormControl('Chicago', {nonNullable: true});
  // 不走事件流，用传统的方法
  public manualWeatherForm = new FormGroup({
    city: new FormControl('Denver', {nonNullable: true}),
    unit: new FormControl('fahrenheit', {nonNullable: true})
  });

  // 通过事件流
  private submitClick$ = new Subject<void>();

  constructor() {
    // FormControl 的 valueChanges 是 RxJS Observable；这里把输入变化通知给父组件。
    // FormControl valueChanges is an RxJS Observable; this emits input changes to the parent.
    this.cityControl.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.cityChange.emit(value);
    });

    // 通过事件流自动监听
    this.manualWeatherForm.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.manualFormChange.emit(`Editing normal form: ${value.city} / ${value.unit}`);
    });

    // 按钮点击也可以变成 RxJS 事件流；throttleTime 防止用户连续快速提交。
    // Button clicks can also become an RxJS event stream; throttleTime prevents rapid duplicate submits.
    this.submitClick$.pipe(
      throttleTime(1000),
      // map((获得从.next() 传进来的值)
      map(() => this.manualWeatherForm.getRawValue()),
      takeUntilDestroyed()
    ).subscribe((value) => {
      this.citySubmit.emit(`${value.city} (${value.unit})`);
    });
  }

  public submitManualCity(): void {
    // button handler 只负责把点击事件送进 Subject，不直接处理 submit 逻辑。
    // The button handler only sends the click event into the Subject; submit logic stays in the stream.
    this.submitClick$.next();
  }
}
