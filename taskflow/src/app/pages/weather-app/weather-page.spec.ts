import { TestBed } from '@angular/core/testing';
import { RxjsLabPageComponent } from './weather-page';

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

describe('RxjsLabPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RxjsLabPageComponent]
    }).compileComponents();
  });

  it('renders the RxJS lab page shell', () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('RxJS Lab');
  });

  it('renders the current city from local state', () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Current city: Chicago');
  });

  it('updates the current city from the input handler', () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    const component = fixture.componentInstance;

    component.setCity('Austin');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Current city: Austin');
  });

  it('renders a derived city summary', () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    const component = fixture.componentInstance;

    component.setCity('Austin');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Searching weather for Austin');
  });

  it('records city input events through the stream', async () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    const component = fixture.componentInstance;

    component.setCity('Austin');
    await sleep(300);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Typed: Austin');
  });

  it('does not record a typed event before the debounce delay finishes', async () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    const component = fixture.componentInstance;

    component.setCity('Austin');
    fixture.detectChanges();

    let root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).not.toContain('Typed: Austin');

    await sleep(300);
    fixture.detectChanges();

    root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Typed: Austin');
  });

  it('does not record the same city twice in a row', async () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    const component = fixture.componentInstance;

    component.setCity('Austin');
    await sleep(300);

    component.setCity('Austin');
    await sleep(300);

    expect(component.cityEvents()).toEqual(['Typed: Austin']);
  });

  it('records preset city button events through the same stream', async () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    const component = fixture.componentInstance;

    component.usePresetCity('Seattle');
    await sleep(300);

    expect(component.city()).toBe('Seattle');
    expect(component.cityEvents()).toEqual(['Selected: Seattle']);
  });

  it('shows a message sent through the shared RxJS service', () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    fixture.detectChanges();

    const sendButton = fixture.nativeElement.querySelector('.send-weather-message-btn') as HTMLButtonElement;
    sendButton.click();
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Message: Weather message from sender');
  });

  it('pops up a toast when a message event is sent', () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    fixture.detectChanges();

    const sendButton = fixture.nativeElement.querySelector('.send-weather-message-btn') as HTMLButtonElement;
    sendButton.click();
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.weather-toast') as HTMLElement;
    expect(toast.textContent).toContain('Weather message from sender');
  });

  it('hides the toast after the display time', async () => {
    const fixture = TestBed.createComponent(RxjsLabPageComponent);
    fixture.detectChanges();

    const sendButton = fixture.nativeElement.querySelector('.send-weather-message-btn') as HTMLButtonElement;
    sendButton.click();
    fixture.detectChanges();

    await sleep(3100);
    fixture.detectChanges();

    const toast = fixture.nativeElement.querySelector('.weather-toast') as HTMLElement | null;
    expect(toast).toBeNull();
  });
});
