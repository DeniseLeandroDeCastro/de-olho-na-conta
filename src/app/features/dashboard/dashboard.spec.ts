import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { of } from 'rxjs';

import { Dashboard } from './dashboard';
import { Transaction } from '../../core/models/transaction';
import { TransactionService } from '../../core/services/transaction';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  const incomeTransaction: Transaction = {
    id: '1',
    description: 'Salário',
    category: 'Receitas',
    amount: 580000,
    type: 'income',
    date: '2026-12-01',
  };

  const expenseTransaction: Transaction = {
    id: '2',
    description: 'Despesas mensais',
    category: 'Despesas',
    amount: 235000,
    type: 'expense',
    date: '2026-12-05',
  };

  beforeEach(async () => {
    registerLocaleData(localePt);

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        {
          provide: TransactionService,
          useValue: {
            getTransactions: () => of([incomeTransaction, expenseTransaction]),
          },
        },
      ],
    }).compileComponents();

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
    component.transactions.set([{ ...incomeTransaction, amount: 700000 }, expenseTransaction]);

    expect(component.balance()).toBe(465000);
  });

  it('should recalculate balance when expense changes', () => {
    component.transactions.set([incomeTransaction, { ...expenseTransaction, amount: 300000 }]);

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

    expect(element.querySelectorAll('app-summary-card').length).toBe(3);
  });
});
