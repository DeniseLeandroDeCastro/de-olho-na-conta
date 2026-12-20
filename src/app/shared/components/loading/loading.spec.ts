import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Loading } from './loading';

describe('Loading', () => {
  let component: Loading;
  let fixture: ComponentFixture<Loading>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Loading],
    }).compileComponents();

    fixture = TestBed.createComponent(Loading);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the default message', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Carregando...');
  });

  it('should display a custom message', () => {
    fixture.componentRef.setInput('message', 'Carregando suas movimentações...');

    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Carregando suas movimentações...');
  });

  it('should render three loading dots', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.loading__dots span').length).toBe(3);
  });

  it('should provide an accessible status', () => {
    const element = fixture.nativeElement as HTMLElement;
    const status = element.querySelector('[role="status"]');

    expect(status).not.toBeNull();
    expect(status?.getAttribute('aria-live')).toBe('polite');
  });
});
