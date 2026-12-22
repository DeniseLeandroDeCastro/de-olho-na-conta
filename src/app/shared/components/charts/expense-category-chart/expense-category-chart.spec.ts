import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Chart } from 'chart.js';

import { ExpenseCategoryChart } from './expense-category-chart';
import { Transaction } from '../../../../core/models/transaction';

const { chartMock } = vi.hoisted(() => ({
  chartMock: {
    data: {
      labels: [] as string[],
      datasets: [
        {
          data: [] as number[],
          backgroundColor: [] as string[],
        },
      ],
    },
    update: vi.fn(),
    destroy: vi.fn(),
  },
}));

vi.mock('chart.js', () => ({
  Chart: Object.assign(
    vi.fn(function () {
      return chartMock;
    }),
    {
      register: vi.fn(),
    },
  ),
  ArcElement: {},
  DoughnutController: {},
  Tooltip: {},
}));

registerLocaleData(localePt, 'pt-BR');

describe('ExpenseCategoryChart', () => {
  let component: ExpenseCategoryChart;
  let fixture: ComponentFixture<ExpenseCategoryChart>;

  const transactions: Transaction[] = [
    {
      id: '1',
      description: 'Salário',
      category: 'Renda mensal',
      amount: 580000,
      type: 'income',
      date: '2026-12-05',
    },
    {
      id: '2',
      description: 'Aluguel',
      category: 'Moradia',
      amount: 150000,
      type: 'expense',
      date: '2026-12-06',
    },
    {
      id: '3',
      description: 'Supermercado',
      category: 'Alimentação',
      amount: 30000,
      type: 'expense',
      date: '2026-12-08',
    },
    {
      id: '4',
      description: 'Feira',
      category: 'Alimentação',
      amount: 15000,
      type: 'expense',
      date: '2026-12-09',
    },
    {
      id: '5',
      description: 'Energia elétrica',
      category: 'Energia',
      amount: 18000,
      type: 'expense',
      date: '2026-12-10',
    },
    {
      id: '6',
      description: 'Internet',
      category: 'Internet',
      amount: 12000,
      type: 'expense',
      date: '2026-12-12',
    },
    {
      id: '7',
      description: 'Transporte',
      category: 'Transporte',
      amount: 10000,
      type: 'expense',
      date: '2026-12-15',
    },
  ];

  beforeEach(async () => {
    vi.clearAllMocks();

    chartMock.data.labels = [];
    chartMock.data.datasets[0].data = [];
    chartMock.data.datasets[0].backgroundColor = [];

    await TestBed.configureTestingModule({
      imports: [ExpenseCategoryChart],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpenseCategoryChart);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('transactions', transactions);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the chart title', () => {
    const title = fixture.nativeElement.querySelector('.expense-category-chart__title');

    expect(title.textContent.trim()).toBe('Despesas por categoria');
  });

  it('should display the chart description', () => {
    const description = fixture.nativeElement.querySelector('.expense-category-chart__description');

    expect(description.textContent.trim()).toBe('Descubra para onde vai seu dinheiro.');
  });

  it('should render an accessible canvas', () => {
    const canvas = fixture.nativeElement.querySelector('canvas');

    expect(canvas).not.toBeNull();
    expect(canvas.getAttribute('role')).toBe('img');

    expect(canvas.getAttribute('aria-label')).toBe(
      'Gráfico de distribuição das despesas por categoria',
    );
  });

  it('should calculate the total expense', () => {
    expect(component.totalExpense()).toBe(235000);
  });

  it('should exclude income transactions', () => {
    const categories = component.categories().map((category) => category.name);

    expect(categories).not.toContain('Renda mensal');
  });

  it('should group expenses by category', () => {
    const category = component.categories().find((category) => category.name === 'Alimentação');

    expect(category?.amount).toBe(45000);
    expect(component.categories().length).toBe(5);
  });

  it('should sort categories by expense amount in descending order', () => {
    const categories = component.categories().map((category) => category.name);

    expect(categories).toEqual(['Moradia', 'Alimentação', 'Energia', 'Internet', 'Transporte']);
  });

  it('should calculate the percentage of each category', () => {
    const category = component.categories().find((category) => category.name === 'Moradia');

    expect(category?.percentage).toBeCloseTo(150000 / 235000);
  });

  it('should calculate percentages totaling one hundred percent', () => {
    const totalPercentage = component
      .categories()
      .reduce((total, category) => total + category.percentage, 0);

    expect(totalPercentage).toBeCloseTo(1);
  });

  it('should display the formatted total expense', () => {
    const total = fixture.nativeElement.querySelector('.expense-category-chart__total strong');

    expect(total.textContent.replace(/\s+/g, ' ').trim()).toBe('R$ 2.350,00');
  });

  it('should render one legend item for each category', () => {
    const items = fixture.nativeElement.querySelectorAll('.expense-category-chart__legend-item');

    expect(items.length).toBe(5);
  });

  it('should create a doughnut chart', () => {
    expect(Chart).toHaveBeenCalledTimes(1);

    expect(Chart).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      expect.objectContaining({
        type: 'doughnut',
      }),
    );
  });

  it('should convert chart amounts from cents to reais', () => {
    expect(Chart).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      expect.objectContaining({
        data: expect.objectContaining({
          labels: ['Moradia', 'Alimentação', 'Energia', 'Internet', 'Transporte'],
          datasets: [
            expect.objectContaining({
              data: [1500, 450, 180, 120, 100],
            }),
          ],
        }),
      }),
    );
  });

  it('should configure a responsive chart', () => {
    expect(Chart).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      expect.objectContaining({
        options: expect.objectContaining({
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
        }),
      }),
    );
  });

  it('should update the chart when transactions change', async () => {
    fixture.componentRef.setInput('transactions', [transactions[1]]);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.totalExpense()).toBe(150000);

    expect(chartMock.data.labels).toEqual(['Moradia']);

    expect(chartMock.data.datasets[0].data).toEqual([1500]);

    expect(chartMock.update).toHaveBeenCalled();
  });

  it('should handle an empty transaction list', async () => {
    fixture.componentRef.setInput('transactions', []);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.totalExpense()).toBe(0);
    expect(component.categories()).toEqual([]);
    expect(chartMock.data.datasets[0].data).toEqual([]);

    const empty = fixture.nativeElement.querySelector('.expense-category-chart__empty');

    expect(empty.textContent.trim()).toBe('Nenhuma despesa registrada.');
  });

  it('should handle transactions containing only income', async () => {
    fixture.componentRef.setInput('transactions', [transactions[0]]);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.totalExpense()).toBe(0);
    expect(component.categories()).toEqual([]);
  });

  it('should exclude categories with zero expense', async () => {
    fixture.componentRef.setInput('transactions', [
      {
        ...transactions[1],
        amount: 0,
      },
    ]);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.totalExpense()).toBe(0);
    expect(component.categories()).toEqual([]);
  });

  it('should not recreate the chart when transactions change', async () => {
    fixture.componentRef.setInput('transactions', [transactions[1]]);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(Chart).toHaveBeenCalledTimes(1);
    expect(chartMock.update).toHaveBeenCalled();
  });

  it('should destroy the chart when the component is destroyed', () => {
    fixture.destroy();

    expect(chartMock.destroy).toHaveBeenCalledTimes(1);
  });
});
