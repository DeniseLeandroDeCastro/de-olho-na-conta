import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { TransactionList } from './transaction-list';
import { Transaction } from '../../../core/models/transaction';

registerLocaleData(localePt, 'pt-BR');

describe('TransactionList', () => {
  let component: TransactionList;
  let fixture: ComponentFixture<TransactionList>;

  const transactions: Transaction[] = [
    {
      id: '1',
      description: 'Salário',
      category: 'Renda mensal',
      amount: 580000,
      type: 'income',
      date: '2026-12-05',
    },
    {
      id: '2',
      description: 'Transporte',
      category: 'Transporte',
      amount: 10000,
      type: 'expense',
      date: '2026-12-15',
    },
    {
      id: '3',
      description: 'Supermercado',
      category: 'Alimentação',
      amount: 45000,
      type: 'expense',
      date: '2026-12-08',
    },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransactionList],
    }).compileComponents();

    fixture = TestBed.createComponent(TransactionList);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('transactions', transactions);
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the default title', () => {
    const title = fixture.nativeElement.querySelector('.transaction-list__title');

    expect(title.textContent.trim()).toBe('Últimas movimentações');
  });

  it('should display the default description', () => {
    const description = fixture.nativeElement.querySelector('.transaction-list__description');

    expect(description.textContent.trim()).toBe('Acompanhe suas receitas e despesas.');
  });

  it('should display a custom title', () => {
    fixture.componentRef.setInput('title', 'Minhas receitas');
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('.transaction-list__title');

    expect(title.textContent.trim()).toBe('Minhas receitas');
  });

  it('should display a custom description', () => {
    fixture.componentRef.setInput('description', 'Acompanhe seus recebimentos.');

    fixture.detectChanges();

    const description = fixture.nativeElement.querySelector('.transaction-list__description');

    expect(description.textContent.trim()).toBe('Acompanhe seus recebimentos.');
  });

  it('should render one item for each transaction', () => {
    const items = fixture.nativeElement.querySelectorAll('app-transaction-item');

    expect(items.length).toBe(3);
  });

  it('should sort transactions by date in descending order', () => {
    const ids = component.sortedTransactions().map((transaction) => transaction.id);

    expect(ids).toEqual(['2', '3', '1']);
  });

  it('should render transactions in descending date order', () => {
    const element = fixture.nativeElement as HTMLElement;

    const descriptions = Array.from(element.querySelectorAll('.transaction-item__description')).map(
      (description) => description.textContent?.trim(),
    );

    expect(descriptions).toEqual(['Transporte', 'Supermercado', 'Salário']);
  });

  it('should not modify the original transaction order', () => {
    component.sortedTransactions();

    const ids = transactions.map((transaction) => transaction.id);

    expect(ids).toEqual(['1', '2', '3']);
  });

  it('should update the list when transactions change', () => {
    fixture.componentRef.setInput('transactions', [transactions[0]]);

    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll('app-transaction-item');

    expect(items.length).toBe(1);
    expect(component.sortedTransactions().length).toBe(1);
  });

  it('should not render items when the transaction list is empty', () => {
    fixture.componentRef.setInput('transactions', []);
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll('app-transaction-item');

    expect(items.length).toBe(0);
    expect(component.sortedTransactions()).toEqual([]);
  });
});
