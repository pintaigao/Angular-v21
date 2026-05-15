import { Component, EventEmitter, input, Input, model, output, Output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskItem } from '../../pages/tasks-page/tasks.service';

export type NewTaskFormValue = {
  title: string;
  priority: TaskItem['priority'];
};

@Component({
  selector: 'app-add-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './add-task-form.html'
})
export class AddTaskFormComponent {
  // required input：父组件必须传值，Angular 会在模板编译期检查。
  // required input: the parent must provide this value; Angular checks it at build time.
  readonly heading = input.required<string>();

  // 普通 input：父组件可以定制默认 priority。
  // regular input: the parent can customize the default priority.
  readonly defaultPriority = input<TaskItem['priority']>('medium');

  // alias：组件内部叫 submitLabel，父组件绑定时叫 buttonText。
  // alias: internally it is submitLabel, externally the parent binds buttonText.
  readonly submitLabel = input('Add Task', {alias: 'buttonText'});

  // 旧式 input：普通 class property，读取时不需要加 ()。
  // Legacy input: a regular class property, so you read it without ().
  @Input() legacyHint = '';

  // model：父子可以通过 [(collapsed)] 做双向绑定。
  // model: parent and child can use [(collapsed)] for two-way binding.
  readonly collapsed = model(false);

  // 子组件只负责“表单模型和校验”，不负责 Store。
  // The child component owns the form model and validation, not the Store.
  readonly newTaskForm = new FormGroup({
    title: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(3)]}),
    priority: new FormControl<TaskItem['priority']>('medium', {nonNullable: true, validators: [Validators.required]})
  });

  // 子组件只向外说明“用户提交了合法数据”。
  // The child only tells the parent that valid data was submitted.
  readonly taskSubmitted = output<NewTaskFormValue>();
  // 旧式写法，仅用于和 output() 对照学习。
  // Legacy syntax, kept only for comparison with output().
  @Output() readonly submittedLegacy = new EventEmitter<NewTaskFormValue>();

  submit(): void {
    // invalid 时只标记 touched，方便模板展示错误，不向父组件发事件。
    // When invalid, only mark controls as touched so the template can show errors; do not emit.
    if (this.newTaskForm.invalid) {
      this.newTaskForm.markAllAsTouched();
      return;
    }

    const value = this.newTaskForm.getRawValue();
    this.taskSubmitted.emit(value);
    this.submittedLegacy.emit(value);
    this.newTaskForm.reset({
      title: '',
      priority: this.defaultPriority()
    });
  }

  toggleCollapsed(): void {
    // model 可以由子组件自己修改，同时把新值同步回父组件。
    // A model can be updated by the child and sync the new value back to the parent.
    this.collapsed.update((value) => !value);
  }
}
