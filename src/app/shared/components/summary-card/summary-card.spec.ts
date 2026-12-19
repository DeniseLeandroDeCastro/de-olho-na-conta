import { ComponentFixture, TestBed } from '@angular/core/testing';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { SummaryCard } from './summary-card';

describe('SummaryCard', () => {
  let component: SummaryCard;
  let fixture: ComponentFixture<SummaryCard>;

  beforeEach(async () => {
    registerLocaleData(localePt);

    await TestBed.configureTestingModule({
      imports: [SummaryCard],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryCard);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('title', 'Saldo disponível');
    fixture.componentRef.setInput('amount', 3450);
    fixture.componentRef.setInput('type', 'balance');

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should display the card title', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.summary-card__title')?.textContent).toContain(
      'Saldo disponível',
    );
  });

  it('should format the amount in Brazilian currency', () => {
    const element = fixture.nativeElement as HTMLElement;
    const amount = element
      .querySelector('.summary-card__amount')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim();

    expect(amount).toBe('R$ 3.450,00');
  });

  it('should apply the balance style', () => {
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.summary-card--balance')).not.toBeNull();
  });

  it('should apply the income style', () => {
    fixture.componentRef.setInput('type', 'income');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.summary-card--income')).not.toBeNull();
  });

  it('should apply the expense style', () => {
    fixture.componentRef.setInput('type', 'expense');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('.summary-card--expense')).not.toBeNull();
  });

  it('should update the displayed amount', () => {
    fixture.componentRef.setInput('amount', 5000);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const amount = element
      .querySelector('.summary-card__amount')
      ?.textContent?.replace(/\s+/g, ' ')
      .trim();

    expect(amount).toBe('R$ 5.000,00');
  });
});
