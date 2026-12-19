import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';

export type SummaryCardType = 'balance' | 'income' | 'expense';

@Component({
  selector: 'app-summary-card',
  imports: [MatCardModule, CurrencyPipe],
  templateUrl: './summary-card.html',
  styleUrl: './summary-card.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SummaryCard {
  readonly title = input.required<string>();
  readonly amount = input.required<number>();
  readonly type = input.required<SummaryCardType>();
}
