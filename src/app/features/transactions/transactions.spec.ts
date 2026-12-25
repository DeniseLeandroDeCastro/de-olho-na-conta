import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { Observable, of, Subject, throwError } from 'rxjs';

import { Transactions } from './transactions';
import { Transaction } from '../../core/models/transaction';
import { TransactionService } from '../../core/services/transaction';
import { provideRouter } from '@angular/router';

describe('Transactions', () => {
  let component: Transactions;
  let fixture: ComponentFixture<Transactions>;
  let transactionsResponse: Observable<Transaction[]>;
  let requestCount: number;

  const incomeTransaction: Transaction = {
    id: '1',
    description: 'Salário',
    category: 'Renda mensal',
    amount: 580000,
    type: 'income',
    date: '2026-12-05',
  };

  const expenseTransaction: Transaction = {
    id: '2',
    description: 'Supermercado',
    category: 'Alimentação',
    amount: 45000,
    type: 'expense',
    date: '2026-12-08',
  };

  const anotherExpenseTransaction: Transaction = {
    id: '3',
    description: 'Padaria',
    category: 'Alimentação',
    amount: 5000,
    type: 'expense',
    date: '2026-12-10',
  };

  const mockTransactions = [
    incomeTransaction,
    expenseTransaction,
    anotherExpenseTransaction,
  ];

  beforeEach(async () => {
    registerLocaleData(localePt, 'pt-BR');

    requestCount = 0;
    transactionsResponse = of(mockTransactions);

    await TestBed.configureTestingModule({
      imports: [Transactions],
      providers: [
        provideRouter([]),
        {
          provide: TransactionService,
          useValue: {
            getTransactions: () => {
              requestCount++;
              return transactionsResponse;
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Transactions);
    component = fixture.componentInstance;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display the page title', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('h1')?.textContent?.trim(),
    ).toBe('Movimentações');
  });

  it('should load transactions when initialized', () => {
    expect(requestCount).toBe(1);
    expect(component.transactions()).toEqual(mockTransactions);
  });

  it('should render the transaction list', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('app-transaction-list'),
    ).not.toBeNull();
  });

  it('should render one item for each transaction', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelectorAll('app-transaction-item').length,
    ).toBe(3);
  });

  it('should initialize with default filters', () => {
    expect(component.searchTerm()).toBe('');
    expect(component.selectedType()).toBe('all');
    expect(component.selectedCategory()).toBe('all');
  });

  it('should return all transactions without filters', () => {
    expect(component.filteredTransactions()).toEqual(
      mockTransactions,
    );
  });

  it('should search by complete description', () => {
    component.updateSearchTerm('Supermercado');

    expect(component.filteredTransactions()).toEqual([
      expenseTransaction,
    ]);
  });

  it('should search by partial description', () => {
    component.updateSearchTerm('mercado');

    expect(component.filteredTransactions()).toEqual([
      expenseTransaction,
    ]);
  });

  it('should search regardless of letter case', () => {
    component.updateSearchTerm('SUPERMERCADO');

    expect(component.filteredTransactions()).toEqual([
      expenseTransaction,
    ]);
  });

  it('should ignore leading and trailing spaces', () => {
    component.updateSearchTerm('  supermercado  ');

    expect(component.filteredTransactions()).toEqual([
      expenseTransaction,
    ]);
  });

  it('should update the search term when the user types', () => {
    const element = fixture.nativeElement as HTMLElement;

    const input = element.querySelector<HTMLInputElement>(
      'input[type="search"]',
    );

    expect(input).not.toBeNull();

    input!.value = 'Padaria';
    input!.dispatchEvent(
      new Event('input', { bubbles: true }),
    );

    fixture.detectChanges();

    expect(component.searchTerm()).toBe('Padaria');

    expect(component.filteredTransactions()).toEqual([
      anotherExpenseTransaction,
    ]);

    expect(
      element.querySelectorAll('app-transaction-item').length,
    ).toBe(1);
  });

  it('should filter income transactions', () => {
    component.updateSelectedType('income');

    expect(component.filteredTransactions()).toEqual([
      incomeTransaction,
    ]);
  });

  it('should filter expense transactions', () => {
    component.updateSelectedType('expense');

    expect(component.filteredTransactions()).toEqual([
      expenseTransaction,
      anotherExpenseTransaction,
    ]);
  });

  it('should return unique categories in alphabetical order', () => {
    expect(component.categories()).toEqual([
      'Alimentação',
      'Renda mensal',
    ]);
  });

  it('should filter transactions by category', () => {
    component.updateSelectedCategory('Alimentação');

    expect(component.filteredTransactions()).toEqual([
      expenseTransaction,
      anotherExpenseTransaction,
    ]);
  });

  it('should combine search, type and category filters', () => {
    component.updateSearchTerm('mercado');
    component.updateSelectedType('expense');
    component.updateSelectedCategory('Alimentação');

    expect(component.filteredTransactions()).toEqual([
      expenseTransaction,
    ]);
  });

  it('should return no results for incompatible filters', () => {
    component.updateSelectedType('income');
    component.updateSelectedCategory('Alimentação');

    expect(component.filteredTransactions()).toEqual([]);
  });

  it('should return all transactions when filters are cleared', () => {
    component.updateSearchTerm('Padaria');
    component.updateSelectedType('expense');
    component.updateSelectedCategory('Alimentação');

    component.updateSearchTerm('');
    component.updateSelectedType('all');
    component.updateSelectedCategory('all');

    expect(component.filteredTransactions()).toEqual(
      mockTransactions,
    );
  });

  it('should render the empty state when no results are found', () => {
    component.updateSearchTerm('Inexistente');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    const emptyState = element.querySelector('app-empty-state');

    expect(emptyState).not.toBeNull();

    expect(emptyState?.textContent).toContain(
      'Nenhuma movimentação encontrada',
    );

    expect(
      element.querySelector('app-transaction-list'),
    ).toBeNull();
  });

  it('should render the empty state when no transactions exist', () => {
    transactionsResponse = of([]);

    component.loadTransactions();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    const emptyState = element.querySelector('app-empty-state');

    expect(emptyState).not.toBeNull();

    expect(emptyState?.textContent).toContain(
      'Nenhuma movimentação cadastrada',
    );

    expect(
      element.querySelector('app-transaction-list'),
    ).toBeNull();
  });

  it('should render the loading state while fetching transactions', () => {
    const response = new Subject<Transaction[]>();

    transactionsResponse = response.asObservable();

    component.loadTransactions();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(component.isLoading()).toBe(true);

    expect(
      element.querySelector('app-loading'),
    ).not.toBeNull();

    expect(
      element.querySelector('app-transaction-list'),
    ).toBeNull();

    response.complete();
  });

  it('should hide the loading state after fetching transactions', () => {
    const response = new Subject<Transaction[]>();

    transactionsResponse = response.asObservable();

    component.loadTransactions();
    fixture.detectChanges();

    response.next(mockTransactions);
    response.complete();

    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(component.isLoading()).toBe(false);

    expect(
      element.querySelector('app-loading'),
    ).toBeNull();

    expect(
      element.querySelector('app-transaction-list'),
    ).not.toBeNull();
  });

  it('should render the error state when the request fails', () => {
    transactionsResponse = throwError(
      () => new Error('Request failed'),
    );

    component.loadTransactions();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(component.isLoading()).toBe(false);

    expect(component.errorMessage()).toBe(
      'Não foi possível carregar as movimentações.',
    );

    expect(
      element.querySelector('app-error-state'),
    ).not.toBeNull();

    expect(
      element.querySelector('app-transaction-list'),
    ).toBeNull();
  });

  it('should reload transactions when the retry button is clicked', () => {
    transactionsResponse = throwError(
      () => new Error('Request failed'),
    );

    component.loadTransactions();
    fixture.detectChanges();

    transactionsResponse = of(mockTransactions);

    const element = fixture.nativeElement as HTMLElement;

    const retryButton = element.querySelector<HTMLButtonElement>(
      'app-error-state button',
    );

    expect(retryButton).not.toBeNull();

    retryButton!.click();
    fixture.detectChanges();

    expect(requestCount).toBe(3);
    expect(component.errorMessage()).toBeNull();
    expect(component.isLoading()).toBe(false);

    expect(
      element.querySelector('app-error-state'),
    ).toBeNull();

    expect(
      element.querySelector('app-transaction-list'),
    ).not.toBeNull();
  });
});
