import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import { By } from '@angular/platform-browser';
import localePt from '@angular/common/locales/pt';
import { Observable, of, Subject, throwError } from 'rxjs';

import { Dashboard } from './dashboard';
import { Transaction } from '../../core/models/transaction';
import { TransactionService } from '../../core/services/transaction';

import { IncomeExpenseChart } from '../../shared/components/charts/income-expense-chart/income-expense-chart';
import { ExpenseCategoryChart } from '../../shared/components/charts/expense-category-chart/expense-category-chart';

@Component({
  selector: 'app-income-expense-chart',
  template: '',
})
class IncomeExpenseChartStub {
  readonly income = input.required<number>();
  readonly expense = input.required<number>();
}

@Component({
  selector: 'app-expense-category-chart',
  template: '',
})
class ExpenseCategoryChartStub {
  readonly transactions = input.required<readonly Transaction[]>();
}

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let transactionsResponse: Observable<Transaction[]>;
  let requestCount: number;

  const incomeTransaction: Transaction = {
    id: '1',
    description: 'Salário',
    category: 'Renda mensal',
    amount: 580000,
    type: 'income',
    date: '2026-12-01',
  };

  const expenseTransaction: Transaction = {
    id: '2',
    description: 'Despesas mensais',
    category: 'Moradia',
    amount: 235000,
    type: 'expense',
    date: '2026-12-05',
  };

  beforeEach(async () => {
    registerLocaleData(localePt, 'pt-BR');

    requestCount = 0;

    transactionsResponse = of([
      incomeTransaction,
      expenseTransaction,
    ]);

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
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
    })
      .overrideComponent(Dashboard, {
        remove: {
          imports: [
            IncomeExpenseChart,
            ExpenseCategoryChart,
          ],
        },
        add: {
          imports: [
            IncomeExpenseChartStub,
            ExpenseCategoryChartStub,
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate the initial balance', () => {
    expect(component.balance()).toBe(345000);
  });

  it('should recalculate balance when income changes', () => {
    component.transactions.set([
      { ...incomeTransaction, amount: 700000 },
      expenseTransaction,
    ]);

    expect(component.balance()).toBe(465000);
  });

  it('should recalculate balance when expense changes', () => {
    component.transactions.set([
      incomeTransaction,
      { ...expenseTransaction, amount: 300000 },
    ]);

    expect(component.balance()).toBe(280000);
  });

  it('should calculate a negative balance', () => {
    component.transactions.set([
      { ...incomeTransaction, amount: 100000 },
      { ...expenseTransaction, amount: 150000 },
    ]);

    expect(component.balance()).toBe(-50000);
  });

  it('should calculate a zero balance', () => {
    component.transactions.set([
      { ...incomeTransaction, amount: 200000 },
      { ...expenseTransaction, amount: 200000 },
    ]);

    expect(component.balance()).toBe(0);
  });

  it('should render three summary cards', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelectorAll('app-summary-card').length,
    ).toBe(3);
  });

  it('should load transactions when initialized', () => {
    expect(requestCount).toBe(1);

    expect(component.transactions()).toEqual([
      incomeTransaction,
      expenseTransaction,
    ]);
  });

  it('should render the transaction list when transactions exist', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('app-transaction-list'),
    ).not.toBeNull();

    expect(
      element.querySelector('app-empty-state'),
    ).toBeNull();
  });

  it('should render one item for each transaction', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelectorAll('app-transaction-item').length,
    ).toBe(2);
  });

  it('should render the empty state when no transactions exist', () => {
    transactionsResponse = of([]);

    component.loadTransactions();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(
      element.querySelector('app-empty-state'),
    ).not.toBeNull();

    expect(
      element.querySelector('app-transaction-list'),
    ).toBeNull();

    expect(component.balance()).toBe(0);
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

    response.next([
      incomeTransaction,
      expenseTransaction,
    ]);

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

    expect(
      element.querySelector('app-loading'),
    ).toBeNull();
  });

  it('should reload transactions when the retry button is clicked', () => {
    transactionsResponse = throwError(
      () => new Error('Request failed'),
    );

    component.loadTransactions();
    fixture.detectChanges();

    transactionsResponse = of([
      incomeTransaction,
      expenseTransaction,
    ]);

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

  it('should render both charts when transactions exist', () => {
    expect(
      fixture.debugElement.query(
        By.directive(IncomeExpenseChartStub),
      ),
    ).not.toBeNull();

    expect(
      fixture.debugElement.query(
        By.directive(ExpenseCategoryChartStub),
      ),
    ).not.toBeNull();
  });

  it('should pass income and expense amounts to the chart', () => {
    const chart = fixture.debugElement.query(
      By.directive(IncomeExpenseChartStub),
    ).componentInstance as IncomeExpenseChartStub;

    expect(chart.income()).toBe(580000);
    expect(chart.expense()).toBe(235000);
  });

  it('should pass transactions to the expense category chart', () => {
    const chart = fixture.debugElement.query(
      By.directive(ExpenseCategoryChartStub),
    ).componentInstance as ExpenseCategoryChartStub;

    expect(chart.transactions()).toEqual([
      incomeTransaction,
      expenseTransaction,
    ]);
  });

  it('should update chart inputs when transactions change', () => {
    const updatedTransactions: Transaction[] = [
      { ...incomeTransaction, amount: 800000 },
      { ...expenseTransaction, amount: 350000 },
    ];

    component.transactions.set(updatedTransactions);
    fixture.detectChanges();

    const incomeExpenseChart = fixture.debugElement.query(
      By.directive(IncomeExpenseChartStub),
    ).componentInstance as IncomeExpenseChartStub;

    const expenseCategoryChart = fixture.debugElement.query(
      By.directive(ExpenseCategoryChartStub),
    ).componentInstance as ExpenseCategoryChartStub;

    expect(incomeExpenseChart.income()).toBe(800000);
    expect(incomeExpenseChart.expense()).toBe(350000);

    expect(expenseCategoryChart.transactions()).toEqual(
      updatedTransactions,
    );
  });

  it('should not render charts when transactions are empty', () => {
    transactionsResponse = of([]);

    component.loadTransactions();
    fixture.detectChanges();

    expect(
      fixture.debugElement.query(
        By.directive(IncomeExpenseChartStub),
      ),
    ).toBeNull();

    expect(
      fixture.debugElement.query(
        By.directive(ExpenseCategoryChartStub),
      ),
    ).toBeNull();
  });

  it('should not render charts while loading transactions', () => {
    const response = new Subject<Transaction[]>();

    transactionsResponse = response.asObservable();

    component.loadTransactions();
    fixture.detectChanges();

    expect(
      fixture.debugElement.query(
        By.directive(IncomeExpenseChartStub),
      ),
    ).toBeNull();

    expect(
      fixture.debugElement.query(
        By.directive(ExpenseCategoryChartStub),
      ),
    ).toBeNull();

    response.complete();
  });

  it('should not render charts when the request fails', () => {
    transactionsResponse = throwError(
      () => new Error('Request failed'),
    );

    component.loadTransactions();
    fixture.detectChanges();

    expect(
      fixture.debugElement.query(
        By.directive(IncomeExpenseChartStub),
      ),
    ).toBeNull();

    expect(
      fixture.debugElement.query(
        By.directive(ExpenseCategoryChartStub),
      ),
    ).toBeNull();
  });

  it('should render charts after successfully retrying a failed request', () => {
    transactionsResponse = throwError(
      () => new Error('Request failed'),
    );

    component.loadTransactions();
    fixture.detectChanges();

    transactionsResponse = of([
      incomeTransaction,
      expenseTransaction,
    ]);

    const element = fixture.nativeElement as HTMLElement;

    const retryButton = element.querySelector<HTMLButtonElement>(
      'app-error-state button',
    );

    expect(retryButton).not.toBeNull();

    retryButton!.click();
    fixture.detectChanges();

    expect(
      fixture.debugElement.query(
        By.directive(IncomeExpenseChartStub),
      ),
    ).not.toBeNull();

    expect(
      fixture.debugElement.query(
        By.directive(ExpenseCategoryChartStub),
      ),
    ).not.toBeNull();
  });
});
