import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { TransactionItem } from './transaction-item';
import { Transaction } from '../../../core/models/transaction';

registerLocaleData(localePt, 'pt-BR');

describe('TransactionItem', () => {
  let component: TransactionItem;
  let fixture: ComponentFixture<TransactionItem>;

  const expenseTransaction: Transaction = {
    id: '3',
    description: 'Supermercado',
    category: 'Alimentação',
    amount: 45000,
    type: 'expense',
    date: '2026-12-08',
  };

  const incomeTransaction: Transaction = {
    id: '1',
    description: 'Salário',
    category: 'Renda mensal',
    amount: 580000,
    type: 'income',
    date: '2026-12-05',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionItem],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionItem);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('transaction', expenseTransaction);

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the transaction description', () => {
    const description = fixture.nativeElement.querySelector('.transaction-item__description');

    expect(description.textContent.trim()).toBe('Supermercado');
  });

  it('should display the transaction category', () => {
    const category = fixture.nativeElement.querySelector('.transaction-item__category');

    expect(category.textContent.trim()).toBe('Alimentação');
  });

  it('should display the formatted transaction date', () => {
    const date = fixture.nativeElement.querySelector('.transaction-item__date');

    expect(date.textContent.trim()).toBe('08/12/2026');
    expect(date.getAttribute('datetime')).toBe('2026-12-08');
  });

  it('should convert the amount from cents to reais', () => {
    expect(component.amount()).toBe(450);
  });

  it('should display the formatted expense amount', () => {
    const amount = fixture.nativeElement.querySelector('.transaction-item__amount');

    expect(amount.textContent.replace(/\s+/g, ' ').trim()).toBe('− R$ 450,00');
  });

  it('should apply the expense style', () => {
    const amount = fixture.nativeElement.querySelector('.transaction-item__amount');

    expect(component.isIncome()).toBe(false);

    expect(amount.classList.contains('transaction-item__amount--expense')).toBe(true);
  });

  it('should display the formatted income amount', () => {
    fixture.componentRef.setInput('transaction', incomeTransaction);

    fixture.detectChanges();

    const amount = fixture.nativeElement.querySelector('.transaction-item__amount');

    expect(amount.textContent.replace(/\s+/g, ' ').trim()).toBe('+ R$ 5.800,00');
  });

  it('should apply the income style', () => {
    fixture.componentRef.setInput('transaction', incomeTransaction);

    fixture.detectChanges();

    const amount = fixture.nativeElement.querySelector('.transaction-item__amount');

    expect(component.isIncome()).toBe(true);

    expect(amount.classList.contains('transaction-item__amount--income')).toBe(true);

    expect(amount.classList.contains('transaction-item__amount--expense')).toBe(false);
  });

  it('should display the correct image for each category', () => {
    const categories = [
      { name: 'Renda mensal', image: 'income.webp' },
      { name: 'Moradia', image: 'housing.webp' },
      { name: 'Alimentação', image: 'food.webp' },
      { name: 'Energia', image: 'energy.webp' },
      { name: 'Internet', image: 'internet.webp' },
      { name: 'Transporte', image: 'transport.webp' },
    ];

    for (const category of categories) {
      fixture.componentRef.setInput('transaction', {
        ...expenseTransaction,
        category: category.name,
      });

      fixture.detectChanges();

      const image = fixture.nativeElement.querySelector('img');

      expect(image.getAttribute('src')).toBe(`images/categories/${category.image}`);
    }
  });

  it('should not render an image for an unknown category', () => {
    fixture.componentRef.setInput('transaction', {
      ...expenseTransaction,
      category: 'Categoria desconhecida',
    });

    fixture.detectChanges();

    expect(component.categoryImage()).toBeNull();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
  });

  it('should render the category image as decorative', () => {
    const image = fixture.nativeElement.querySelector('img');

    expect(image.getAttribute('alt')).toBe('');
  });
});
