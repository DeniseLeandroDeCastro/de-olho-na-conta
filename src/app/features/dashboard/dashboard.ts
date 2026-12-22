import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { TransactionList } from '../../shared/components/transaction-list/transaction-list';

import { SummaryCard } from '../../shared/components/summary-card/summary-card';
import { Loading } from '../../shared/components/loading/loading';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';
import { Transaction } from '../../core/models/transaction';
import { TransactionService } from '../../core/services/transaction';
import { IncomeExpenseChart } from '../../shared/components/charts/income-expense-chart/income-expense-chart';
import { ExpenseCategoryChart } from '../../shared/components/charts/expense-category-chart/expense-category-chart';

@Component({
  selector: 'app-dashboard',
  imports: [
    SummaryCard,
    Loading,
    EmptyState,
    ErrorState,
    TransactionList,
    IncomeExpenseChart,
    ExpenseCategoryChart,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly transactionService = inject(TransactionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly transactions = signal<Transaction[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly income = computed(() =>
    this.transactions()
      .filter((transaction) => transaction.type === 'income')
      .reduce((total, transaction) => total + transaction.amount, 0),
  );

  readonly expense = computed(() =>
    this.transactions()
      .filter((transaction) => transaction.type === 'expense')
      .reduce((total, transaction) => total + transaction.amount, 0),
  );

  readonly balance = computed(() => this.income() - this.expense());

  constructor() {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.transactionService
      .getTransactions()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoading.set(false)),
      )
      .subscribe({
        next: (transactions) => this.transactions.set(transactions),
        error: () => {
          this.errorMessage.set('Não foi possível carregar as movimentações.');
        },
      });
  }
}
