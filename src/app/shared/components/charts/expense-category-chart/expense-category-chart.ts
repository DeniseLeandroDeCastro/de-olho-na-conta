import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  viewChild,
} from '@angular/core';

import { CurrencyPipe, PercentPipe } from '@angular/common';

import {
  ArcElement,
  Chart,
  DoughnutController,
  Tooltip,
} from 'chart.js';

import { Transaction } from '../../../../core/models/transaction';

Chart.register(
  DoughnutController,
  ArcElement,
  Tooltip,
);

@Component({
  selector: 'app-expense-category-chart',
  imports: [CurrencyPipe, PercentPipe],
  templateUrl: './expense-category-chart.html',
  styleUrl: './expense-category-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExpenseCategoryChart {
  readonly transactions = input.required<readonly Transaction[]>();

  private readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('chartCanvas');

  private readonly destroyRef = inject(DestroyRef);

  private chart?: Chart<'doughnut', number[], string>;

  private readonly chartColors = [
    '--color-chart-purple',
    '--color-chart-teal',
    '--color-chart-yellow',
    '--color-chart-blue',
    '--color-chart-coral',
    '--color-chart-green',
    '--color-chart-orange',
    '--color-chart-lavender',
  ];

  private readonly currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  readonly totalExpense = computed(() =>
    this.transactions()
      .filter((transaction) => transaction.type === 'expense')
      .reduce((total, transaction) => total + transaction.amount, 0),
  );

  readonly categories = computed(() => {
    const grouped = new Map<string, number>();
    const total = this.totalExpense();

    for (const transaction of this.transactions()) {
      if (transaction.type !== 'expense') {
        continue;
      }

      const current = grouped.get(transaction.category) ?? 0;

      grouped.set(
        transaction.category,
        current + transaction.amount,
      );
    }

    return Array.from(grouped.entries())
      .filter(([, amount]) => amount > 0)
      .sort((first, second) => second[1] - first[1])
      .map(([name, amount], index) => ({
        name,
        amount,
        percentage: total > 0 ? amount / total : 0,
        color: this.chartColors[index % this.chartColors.length],
      }));
  });

  constructor() {
    afterRenderEffect(() => {
      const categories = this.categories();
      const canvas = this.canvas().nativeElement;
      const styles = getComputedStyle(canvas);

      const labels = categories.map(
        (category) => category.name,
      );

      const values = categories.map(
        (category) => category.amount / 100,
      );

      const colors = categories.map((category) =>
        styles.getPropertyValue(category.color).trim(),
      );

      if (this.chart) {
        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = values;
        this.chart.data.datasets[0].backgroundColor = colors;

        this.chart.update();
      } else {
        this.createChart(labels, values, colors);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.chart?.destroy();
    });
  }

  private createChart(
    labels: string[],
    values: number[],
    colors: string[],
  ): void {
    this.chart = new Chart(this.canvas().nativeElement, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: colors,
            borderWidth: 0,
            hoverOffset: 6,
            spacing: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          tooltip: {
            callbacks: {
              label: (context) =>
                `${context.label}: ${this.currencyFormatter.format(
                  context.parsed,
                )}`,
            },
          },
        },
      },
    });
  }
}
