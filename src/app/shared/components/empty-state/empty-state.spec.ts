import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  let component: EmptyState;
  let fixture: ComponentFixture<EmptyState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyState],
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyState);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('image', 'images/empty-transactions.webp');

    fixture.componentRef.setInput('title', 'Nenhuma movimentação cadastrada');

    fixture.componentRef.setInput('description', 'Suas movimentações serão exibidas aqui.');

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the provided image', () => {
    const image = fixture.nativeElement.querySelector('.empty-state__image');

    expect(image.getAttribute('src')).toBe('images/empty-transactions.webp');
  });

  it('should display the provided title', () => {
    const title = fixture.nativeElement.querySelector('.empty-state__title');

    expect(title.textContent.trim()).toBe('Nenhuma movimentação cadastrada');
  });

  it('should display the provided description', () => {
    const description = fixture.nativeElement.querySelector('.empty-state__description');

    expect(description.textContent.trim()).toBe('Suas movimentações serão exibidas aqui.');
  });

  it('should provide an accessible status role', () => {
    const container = fixture.nativeElement.querySelector('.empty-state');

    expect(container.getAttribute('role')).toBe('status');
  });
});
