import { Component } from '@angular/core';

type LearningStep = {
  id: number;
  title: string;
  focus: string;
};

@Component({
  selector: 'app-learning-page',
  templateUrl: './learning-page.html',
  styleUrl: './learning-page.scss'
})
export class LearningPageComponent {
  protected readonly steps: LearningStep[] = [
    { id: 2, title: 'Signals', focus: 'signal + computed for local state' },
    { id: 3, title: 'Signals effect', focus: 'side effects and boundaries' },
    { id: 4, title: 'RxJS streams', focus: 'service observables and stream flow' },
    { id: 5, title: 'RxJS operators', focus: 'debounceTime, switchMap, catchError' },
    { id: 6, title: 'Interop', focus: 'toSignal and toObservable bridge' },
    { id: 7, title: 'NgRx store', focus: 'actions, reducer, selectors' },
    { id: 8, title: 'NgRx effects', focus: 'api flow and loading/error states' },
    { id: 9, title: 'Store in UI', focus: 'selector-first component usage' },
    { id: 10, title: 'Testing', focus: 'reducer/effect/selector tests' }
  ];
}
