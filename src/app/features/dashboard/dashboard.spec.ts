import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { Dashboard } from './dashboard';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    registerLocaleData(localePt);

    await TestBed.configureTestingModule({
      imports: [Dashboard],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should calculate the initial balance', () => {
    expect(component.balance()).toBe(3450);
  });

  it('should recalculate balance when income changes', () => {
    component.income.set(7000);

    expect(component.balance()).toBe(4650);
  });

  it('should recalculate balance when expense changes', () => {
    component.expense.set(3000);

    expect(component.balance()).toBe(2800);
  });

  it('should calculate a negative balance', () => {
    component.income.set(1000);
    component.expense.set(1500);

    expect(component.balance()).toBe(-500);
  });

  it('should calculate a zero balance', () => {
    component.income.set(2000);
    component.expense.set(2000);

    expect(component.balance()).toBe(0);
  });

  it('should render three summary cards', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('app-summary-card').length).toBe(3);
  });
});
