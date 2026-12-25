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

  it('should initialize with the menu closed', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component.isMenuOpen()).toBe(false);

    expect(compiled.querySelector('.app-shell__sidebar--open')).toBeNull();

    expect(compiled.querySelector('.app-shell__overlay')).toBeNull();
  });

  it('should open the menu when toggleMenu is called', () => {
    component.toggleMenu();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(component.isMenuOpen()).toBe(true);

    expect(compiled.querySelector('.app-shell__sidebar--open')).not.toBeNull();
  });

  it('should close the menu when toggleMenu is called twice', () => {
    component.toggleMenu();
    component.toggleMenu();
    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);
  });

  it('should close the menu when closeMenu is called', () => {
    component.toggleMenu();
    component.closeMenu();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(component.isMenuOpen()).toBe(false);

    expect(compiled.querySelector('.app-shell__sidebar--open')).toBeNull();
  });

  it('should open the menu when the header menu button is clicked', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    const menuButton = compiled.querySelector<HTMLButtonElement>('.header__menu-button');

    expect(menuButton).not.toBeNull();

    menuButton!.click();
    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(true);

    expect(compiled.querySelector('.app-shell__overlay')).not.toBeNull();
  });

  it('should close the menu when the overlay is clicked', () => {
    component.toggleMenu();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    const overlay = compiled.querySelector<HTMLButtonElement>('.app-shell__overlay');

    expect(overlay).not.toBeNull();

    overlay!.click();
    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);

    expect(compiled.querySelector('.app-shell__overlay')).toBeNull();
  });

  it('should close the menu when a sidebar item is selected', () => {
    component.toggleMenu();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    const menuItem = compiled.querySelector<HTMLAnchorElement>('.sidebar__link');

    expect(menuItem).not.toBeNull();

    menuItem!.click();
    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);
  });

  it('should close the menu when Escape is pressed', () => {
    component.toggleMenu();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    const appShell = compiled.querySelector('.app-shell');

    expect(appShell).not.toBeNull();

    appShell!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
      }),
    );

    fixture.detectChanges();

    expect(component.isMenuOpen()).toBe(false);

    expect(compiled.querySelector('.app-shell__overlay')).toBeNull();
  });
});
