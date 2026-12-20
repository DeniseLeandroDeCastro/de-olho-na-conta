import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';

import { SummaryCard } from '../../shared/components/summary-card/summary-card';
import { Transaction } from '../../core/models/transaction';
import { TransactionService } from '../../core/services/transaction';

@Component({
  selector: 'app-dashboard',
  imports: [SummaryCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  private readonly transactionService = inject(TransactionService);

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
    this.transactionService
      .getTransactions()
      .pipe(
        takeUntilDestroyed(),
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
