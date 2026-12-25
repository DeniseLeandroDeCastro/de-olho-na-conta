import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the header element', () => {
    const header = fixture.nativeElement.querySelector('header');

    expect(header).not.toBeNull();
  });

  it('should display the header title', () => {
    const title = fixture.nativeElement.querySelector('.header__title');

    expect(title.textContent.trim()).toBe('Minha conta');
  });

  it('should not display the application logo', () => {
    const logo = fixture.nativeElement.querySelector('img');

    expect(logo).toBeNull();
  });

  it('should render the menu button', () => {
    const button = fixture.nativeElement.querySelector('.header__menu-button');

    expect(button).not.toBeNull();
  });

  it('should initialize with the menu closed', () => {
    expect(component.isMenuOpen()).toBe(false);
  });

  it('should display the menu icon when the menu is closed', () => {
    const icon = fixture.nativeElement.querySelector('.header__menu-button mat-icon');

    expect(icon.textContent.trim()).toBe('menu');
  });

  it('should display the close icon when the menu is open', () => {
    fixture.componentRef.setInput('isMenuOpen', true);
    fixture.detectChanges();

    const icon = fixture.nativeElement.querySelector('.header__menu-button mat-icon');

    expect(icon.textContent.trim()).toBe('close');
  });

  it('should emit menuToggle when the menu button is clicked', () => {
    const emitSpy = vi.spyOn(component.menuToggle, 'emit');

    const button = fixture.nativeElement.querySelector('.header__menu-button');

    button.click();

    expect(emitSpy).toHaveBeenCalledTimes(1);
  });

  it('should display accessibility attributes when the menu is closed', () => {
    const button = fixture.nativeElement.querySelector('.header__menu-button');

    expect(button.getAttribute('aria-label')).toBe('Abrir menu');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe('main-sidebar');
  });

  it('should update accessibility attributes when the menu is open', () => {
    fixture.componentRef.setInput('isMenuOpen', true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.header__menu-button');

    expect(button.getAttribute('aria-label')).toBe('Fechar menu');
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(button.getAttribute('aria-controls')).toBe('main-sidebar');
  });
});
