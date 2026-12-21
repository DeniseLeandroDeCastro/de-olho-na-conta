import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Transaction } from '../../../core/models/transaction';
import { TransactionItem } from '../transaction-item/transaction-item';

@Component({
  selector: 'app-transaction-list',
  imports: [TransactionItem],
  templateUrl: './transaction-list.html',
  styleUrl: './transaction-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionList {
  readonly transactions = input.required<readonly Transaction[]>();
  readonly title = input('Últimas movimentações');
  readonly description = input('Acompanhe suas receitas e despesas.');

  readonly sortedTransactions = computed(() =>
    [...this.transactions()].sort((first, second) => second.date.localeCompare(first.date)),
  );
}
