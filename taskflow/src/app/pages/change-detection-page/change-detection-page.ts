import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-change-detection-page',
  templateUrl: './change-detection-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChangeDetectionPageComponent {
  public signalCount = signal(0);
  public normalCount = 0;
  public asyncSignalMessage = signal('Not started');
  public asyncNormalMessage = 'Not started';

  public signalSummary = computed(() => `Signal count: ${this.signalCount()}`);

  // Template event 会触发当前组件检查；OnPush 下普通 property 也会更新。
  // A template event marks this component for checking; normal properties can update under OnPush here.
  public incrementNormalCount(): void {
    this.normalCount += 1;
  }

  // Signal 更新会通知 Angular 这个组件依赖的值变了。
  // Updating a signal tells Angular that a value used by this component changed.
  public incrementSignalCount(): void {
    this.signalCount.update((count) => count + 1);
  }

  // setTimeout 改普通 property 不一定让 OnPush 组件重新渲染；signal 更可靠。
  // setTimeout changing a normal property may not re-render an OnPush component; signal is more reliable.
  public runAsyncDemo(): void {
    this.asyncSignalMessage.set('Waiting for async update...');
    this.asyncNormalMessage = 'Waiting for async update...';

    setTimeout(() => {
      this.asyncSignalMessage.set('Signal async update rendered');
      this.asyncNormalMessage = 'Normal async property changed';
    }, 700);
  }
}
