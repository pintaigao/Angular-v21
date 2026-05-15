import { TestBed } from '@angular/core/testing';
import { AddTaskFormComponent } from './add-task-form';

describe('AddTaskFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddTaskFormComponent]
    }).compileComponents();
  });

  it('emits valid form data and resets after submit', () => {
    const fixture = TestBed.createComponent(AddTaskFormComponent);
    const component = fixture.componentInstance;
    const submitted: unknown[] = [];

    component.taskSubmitted.subscribe((value) => submitted.push(value));
    component.newTaskForm.setValue({
      title: 'Learn reactive forms',
      priority: 'high'
    });
    component.submit();

    expect(submitted).toEqual([{title: 'Learn reactive forms', priority: 'high'}]);
    expect(component.newTaskForm.getRawValue()).toEqual({title: '', priority: 'medium'});
  });

  it('does not emit when title is shorter than three characters', () => {
    const fixture = TestBed.createComponent(AddTaskFormComponent);
    const component = fixture.componentInstance;
    const submitted: unknown[] = [];

    component.taskSubmitted.subscribe((value) => submitted.push(value));
    component.newTaskForm.setValue({
      title: 'Hi',
      priority: 'medium'
    });
    component.submit();

    expect(submitted).toEqual([]);
    expect(component.newTaskForm.invalid).toBe(true);
  });

  it('uses the configured default priority when the form resets', () => {
    const fixture = TestBed.createComponent(AddTaskFormComponent);
    fixture.componentRef.setInput('heading', 'Create a task');
    fixture.componentRef.setInput('defaultPriority', 'high');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.newTaskForm.setValue({
      title: 'Learn component input',
      priority: 'low'
    });
    component.submit();

    expect(component.newTaskForm.getRawValue()).toEqual({title: '', priority: 'high'});
  });

  it('emits the legacy EventEmitter output for comparison', () => {
    const fixture = TestBed.createComponent(AddTaskFormComponent);
    const component = fixture.componentInstance;
    const submitted: unknown[] = [];

    component.submittedLegacy.subscribe((value) => submitted.push(value));
    component.newTaskForm.setValue({
      title: 'Compare outputs',
      priority: 'medium'
    });
    component.submit();

    expect(submitted).toEqual([{title: 'Compare outputs', priority: 'medium'}]);
  });

  it('toggles the collapsed model value', () => {
    const fixture = TestBed.createComponent(AddTaskFormComponent);
    const component = fixture.componentInstance;

    expect(component.collapsed()).toBe(false);

    component.toggleCollapsed();

    expect(component.collapsed()).toBe(true);
  });

  it('renders the legacy Input value for comparison', () => {
    const fixture = TestBed.createComponent(AddTaskFormComponent);
    fixture.componentRef.setInput('heading', 'Create a task');
    fixture.componentRef.setInput('legacyHint', 'This uses @Input()');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('This uses @Input()');
  });
});
