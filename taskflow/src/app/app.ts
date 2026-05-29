import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

type NavItem = {
  label: string;
  hint: string;
  path: string;
};

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly appName = 'TaskFlow Learning Lab';

  protected readonly navItems: NavItem[] = [
    { label: 'Tasks', hint: 'Step 2 starts here', path: '/tasks' },
    { label: 'RxJS Lab', hint: 'step by step', path: '/rxjs-lab' },
    { label: 'Senior RxJS', hint: 'mapping', path: '/senior-rxjs' },
    { label: 'Change Detection', hint: 'OnPush', path: '/change-detection' },
    { label: 'Learning', hint: 'Step map', path: '/learning' }
  ];
}
