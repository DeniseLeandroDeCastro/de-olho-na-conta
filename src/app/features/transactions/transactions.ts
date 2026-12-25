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

import { Transaction } from '../../core/models/transaction';
import { TransactionService } from '../../core/services/transaction';
import { TransactionList } from '../../shared/components/transaction-list/transaction-list';
import { Loading } from '../../shared/components/loading/loading';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { ErrorState } from '../../shared/components/error-state/error-state';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';

import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-transactions',
  imports: [
    TransactionList,
    Loading,
    EmptyState,
    ErrorState,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSelectModule,
    RouterLink,
    MatButtonModule,
  ],
  templateUrl: './transactions.html',
  styleUrl: './transactions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Transactions {
  private readonly transactionService = inject(TransactionService);
  private readonly destroyRef = inject(DestroyRef);

  readonly transactions = signal<Transaction[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly searchTerm = signal('');
  readonly selectedType = signal<Transaction['type'] | 'all'>('all');
  readonly selectedCategory = signal('all');

  readonly categories = computed(() =>
    [...new Set(this.transactions().map((transaction) => transaction.category))].sort(
      (first, second) => first.localeCompare(second, 'pt-BR'),
    ),
  );

  readonly filteredTransactions = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();
    const type = this.selectedType();
    const category = this.selectedCategory();

    return this.transactions().filter((transaction) => {
      const matchesSearch = transaction.description.toLowerCase().includes(search);

      const matchesType = type === 'all' || transaction.type === type;

      const matchesCategory = category === 'all' || transaction.category === category;

      return matchesSearch && matchesType && matchesCategory;
    });
  });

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

  updateSearchTerm(value: string): void {
    this.searchTerm.set(value);
  }

  updateSelectedType(value: Transaction['type'] | 'all'): void {
    this.selectedType.set(value);
  }

  updateSelectedCategory(value: string): void {
    this.selectedCategory.set(value);
  }
}
