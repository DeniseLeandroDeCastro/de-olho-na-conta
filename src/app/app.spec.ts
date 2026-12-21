import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('App', () => {
  let component: App;
  let fixture: ComponentFixture<App>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(App);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the app', () => {
    expect(component).toBeTruthy();
  });

  it('should render the app shell', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.app-shell')).not.toBeNull();
  });

  it('should render the sidebar component', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-sidebar')).not.toBeNull();
  });

  it('should render the header component', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('app-header')).not.toBeNull();
  });

  it('should render the main content area', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('main')).not.toBeNull();
  });

  it('should render the router outlet inside the main content', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('main router-outlet')).not.toBeNull();
  });

  it('should display the application logo only in the sidebar', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    const logos = compiled.querySelectorAll('img[src="images/de-olho-na-conta-logo.webp"]');

    expect(logos.length).toBe(1);
    expect(logos[0].closest('app-sidebar')).not.toBeNull();
  });
});
