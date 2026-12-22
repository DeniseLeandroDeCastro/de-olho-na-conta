import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  inject,
  input,
  viewChild,
} from '@angular/core';

import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from 'chart.js';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

@Component({
  selector: 'app-income-expense-chart',
  imports: [],
  templateUrl: './income-expense-chart.html',
  styleUrl: './income-expense-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncomeExpenseChart {
  readonly income = input.required<number>();
  readonly expense = input.required<number>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('chartCanvas');

  private readonly destroyRef = inject(DestroyRef);

  private chart?: Chart<'bar', number[], string>;

  private readonly currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  constructor() {
    afterRenderEffect(() => {
      const values = [this.income() / 100, this.expense() / 100];

      if (this.chart) {
        this.chart.data.datasets[0].data = values;
        this.chart.update();
      } else {
        this.createChart(values);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.chart?.destroy();
    });
  }

  private createChart(values: number[]): void {
    const canvas = this.canvas().nativeElement;
    const styles = getComputedStyle(canvas);

    const incomeColor = styles.getPropertyValue('--color-income-text').trim();

    const expenseColor = styles.getPropertyValue('--color-expense-text').trim();

    const textColor = styles.getPropertyValue('--color-text-secondary').trim();

    const borderColor = styles.getPropertyValue('--color-border').trim();

    this.chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: ['Receitas', 'Despesas'],
        datasets: [
          {
            data: values,
            backgroundColor: [incomeColor, expenseColor],
            borderRadius: 8,
            borderSkipped: false,
            maxBarThickness: 80,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            grid: {
              display: false,
            },
            ticks: {
              color: textColor,
            },
            border: {
              display: false,
            },
          },
          y: {
            beginAtZero: true,
            grid: {
              color: borderColor,
            },
            border: {
              display: false,
            },
            ticks: {
              color: textColor,
              callback: (value) => this.currencyFormatter.format(Number(value)),
            },
          },
        },
        plugins: {
          tooltip: {
            callbacks: {
              label: (context) => this.currencyFormatter.format(context.parsed.y ?? 0),
            },
          },
        },
      },
    });
  }
}
