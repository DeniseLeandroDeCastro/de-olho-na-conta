import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Transaction } from '../../../core/models/transaction';

@Component({
  selector: 'app-transaction-item',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './transaction-item.html',
  styleUrl: './transaction-item.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionItem {
  readonly transaction = input.required<Transaction>();

  private readonly categoryImages: Record<string, string> = {
    'Renda mensal': 'income.webp',
    Moradia: 'housing.webp',
    Alimentação: 'food.webp',
    Energia: 'energy.webp',
    Internet: 'internet.webp',
    Transporte: 'transport.webp',
  };

  readonly categoryImage = computed(() => {
    const image = this.categoryImages[this.transaction().category];

    return image ? `images/categories/${image}` : null;
  });

  readonly isIncome = computed(() => this.transaction().type === 'income');

  readonly amount = computed(() => this.transaction().amount / 100);
}
