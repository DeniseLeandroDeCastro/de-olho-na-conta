import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [provideRouter([])],
    }).compileComponents();

    const router = TestBed.inject(Router);

    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should render the sidebar element', () => {
    const sidebar = fixture.nativeElement.querySelector('aside');

    expect(sidebar).not.toBeNull();
  });

  it('should display the application logo', () => {
    const logo = fixture.nativeElement.querySelector('.sidebar__logo');

    expect(logo).not.toBeNull();
    expect(logo.getAttribute('src')).toBe('images/de-olho-na-conta-logo.webp');
  });

  it('should provide an accessible description for the logo', () => {
    const logo = fixture.nativeElement.querySelector('.sidebar__logo');

    expect(logo.getAttribute('alt')).toBe('De Olho na Conta');
  });

  it('should provide an accessible navigation label', () => {
    const navigation = fixture.nativeElement.querySelector('nav');

    expect(navigation.getAttribute('aria-label')).toBe('Menu principal');
  });

  it('should render six navigation links', () => {
    const links = fixture.nativeElement.querySelectorAll('.sidebar__link');

    expect(links.length).toBe(6);
  });

  it('should display the expected navigation labels', () => {
    const element = fixture.nativeElement as HTMLElement;

    const labels = Array.from(element.querySelectorAll('.sidebar__link span')).map((label) =>
      label.textContent?.trim(),
    );

    expect(labels).toEqual([
      'Visão geral',
      'Movimentações',
      'Receitas',
      'Despesas',
      'Categorias',
      'Configurações',
    ]);
  });

  it('should render an icon for each navigation link', () => {
    const icons = fixture.nativeElement.querySelectorAll('.sidebar__link mat-icon');

    expect(icons.length).toBe(6);
  });

  it('should provide the expected navigation routes', () => {
    const element = fixture.nativeElement as HTMLElement;

    const routes = Array.from(element.querySelectorAll('.sidebar__link')).map((link) =>
      link.getAttribute('href'),
    );

    expect(routes).toEqual([
      '/',
      '/transactions',
      '/income',
      '/expenses',
      '/categories',
      '/settings',
    ]);
  });

  it('should emit menuItemSelected when the brand is clicked', () => {
    const emitSpy = vi.spyOn(component.menuItemSelected, 'emit');

    const element = fixture.nativeElement as HTMLElement;

    const brand = element.querySelector<HTMLAnchorElement>('.sidebar__brand');

    expect(brand).not.toBeNull();

    brand!.click();

    expect(emitSpy).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['Visão geral', '/'],
    ['Movimentações', '/transactions'],
    ['Receitas', '/income'],
    ['Despesas', '/expenses'],
    ['Categorias', '/categories'],
    ['Configurações', '/settings'],
  ])('should emit menuItemSelected when %s is clicked', (_, route) => {
    const emitSpy = vi.spyOn(component.menuItemSelected, 'emit');

    const element = fixture.nativeElement as HTMLElement;

    const link = element.querySelector<HTMLAnchorElement>(`.sidebar__link[href="${route}"]`);

    expect(link).not.toBeNull();

    link!.click();

    expect(emitSpy).toHaveBeenCalledTimes(1);
  });
});
