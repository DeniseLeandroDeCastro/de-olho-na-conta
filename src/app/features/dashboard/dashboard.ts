import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { SummaryCard } from '../../shared/components/summary-card/summary-card';

@Component({
  selector: 'app-dashboard',
  imports: [SummaryCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard {
  readonly income = signal(5800);
  readonly expense = signal(2350);

  readonly balance = computed(() => this.income() - this.expense());
}
