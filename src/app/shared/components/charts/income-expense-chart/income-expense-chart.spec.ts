import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Chart } from 'chart.js';

import { IncomeExpenseChart } from './income-expense-chart';

const { chartMock } = vi.hoisted(() => {
  vi.resetModules();

  return {
    chartMock: {
      data: {
        datasets: [{ data: [] as number[] }],
      },
      update: vi.fn(),
      destroy: vi.fn(),
    },
  };
});

vi.mock('chart.js', () => ({
  Chart: Object.assign(
    vi.fn(function () {
      return chartMock;
    }),
    {
      register: vi.fn(),
    },
  ),
  BarController: {},
  BarElement: {},
  CategoryScale: {},
  LinearScale: {},
  Tooltip: {},
}));

describe('IncomeExpenseChart', () => {
  let component: IncomeExpenseChart;
  let fixture: ComponentFixture<IncomeExpenseChart>;

  beforeEach(async () => {
    vi.clearAllMocks();

    chartMock.data.datasets[0].data = [];

    await TestBed.configureTestingModule({
      imports: [IncomeExpenseChart],
    }).compileComponents();

    fixture = TestBed.createComponent(IncomeExpenseChart);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('income', 580000);
    fixture.componentRef.setInput('expense', 235000);

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the chart title', () => {
    const title = fixture.nativeElement.querySelector('.income-expense-chart__title');

    expect(title.textContent.trim()).toBe('Receitas e despesas');
  });

  it('should display the chart description', () => {
    const description = fixture.nativeElement.querySelector('.income-expense-chart__description');

    expect(description.textContent.trim()).toBe('Compare seus recebimentos e gastos.');
  });

  it('should render the canvas element', () => {
    const canvas = fixture.nativeElement.querySelector('canvas');

    expect(canvas).not.toBeNull();
  });

  it('should provide an accessible chart description', () => {
    const canvas = fixture.nativeElement.querySelector('canvas');

    expect(canvas.getAttribute('role')).toBe('img');

    expect(canvas.getAttribute('aria-label')).toBe(
      'Comparativo financeiro. Receitas: 5800 reais. Despesas: 2350 reais.',
    );
  });

  it('should create a bar chart', () => {
    expect(Chart).toHaveBeenCalledTimes(1);

    expect(Chart).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      expect.objectContaining({
        type: 'bar',
      }),
    );
  });

  it('should convert amounts from cents to reais', () => {
    expect(Chart).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      expect.objectContaining({
        data: expect.objectContaining({
          labels: ['Receitas', 'Despesas'],
          datasets: [
            expect.objectContaining({
              data: [5800, 2350],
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
        }),
      }),
    );
  });

  it('should update the chart when income changes', async () => {
    fixture.componentRef.setInput('income', 700000);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(chartMock.data.datasets[0].data).toEqual([7000, 2350]);

    expect(chartMock.update).toHaveBeenCalled();
  });

  it('should update the chart when expense changes', async () => {
    fixture.componentRef.setInput('expense', 300000);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(chartMock.data.datasets[0].data).toEqual([5800, 3000]);

    expect(chartMock.update).toHaveBeenCalled();
  });

  it('should handle zero income and expense', async () => {
    fixture.componentRef.setInput('income', 0);
    fixture.componentRef.setInput('expense', 0);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(chartMock.data.datasets[0].data).toEqual([0, 0]);

    expect(chartMock.update).toHaveBeenCalled();
  });

  it('should not recreate the chart when values change', async () => {
    fixture.componentRef.setInput('income', 800000);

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
