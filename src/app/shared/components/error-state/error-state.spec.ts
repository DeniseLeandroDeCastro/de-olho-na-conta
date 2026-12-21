import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ErrorState } from './error-state';

describe('ErrorState', () => {
  let component: ErrorState;
  let fixture: ComponentFixture<ErrorState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ErrorState],
    }).compileComponents();

    fixture = TestBed.createComponent(ErrorState);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('image', 'images/error-transactions.webp');

    fixture.componentRef.setInput('message', 'Não foi possível carregar as movimentações.');

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the provided image', () => {
    const image = fixture.nativeElement.querySelector('.error-state__image');

    expect(image.getAttribute('src')).toBe('images/error-transactions.webp');
  });

  it('should display the provided message', () => {
    const message = fixture.nativeElement.querySelector('.error-state__message');

    expect(message.textContent.trim()).toBe('Não foi possível carregar as movimentações.');
  });

  it('should display the default button label', () => {
    const button = fixture.nativeElement.querySelector('.error-state__button');

    expect(button.textContent.trim()).toBe('Tentar novamente');
  });

  it('should display a custom button label', () => {
    fixture.componentRef.setInput('buttonLabel', 'Recarregar');

    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('.error-state__button');

    expect(button.textContent.trim()).toBe('Recarregar');
  });

  it('should emit retry when the button is clicked', () => {
    let retryCount = 0;

    component.retry.subscribe(() => {
      retryCount++;
    });

    const button = fixture.nativeElement.querySelector('.error-state__button') as HTMLButtonElement;

    button.click();

    expect(retryCount).toBe(1);
  });

  it('should provide an accessible alert role', () => {
    const container = fixture.nativeElement.querySelector('.error-state');

    expect(container.getAttribute('role')).toBe('alert');
  });
});
