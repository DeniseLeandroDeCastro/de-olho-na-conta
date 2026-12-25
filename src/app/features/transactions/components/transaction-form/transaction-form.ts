import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';

import { CreateTransaction, TransactionType } from '../../../../core/models/transaction';

@Component({
  selector: 'app-transaction-form',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatRadioModule,
    MatButtonModule,
  ],
  templateUrl: './transaction-form.html',
  styleUrl: './transaction-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionForm {
  private readonly formBuilder = inject(FormBuilder);

  readonly selectedType = signal<TransactionType>('expense');

  private readonly incomeCategories = ['Renda mensal', 'Freelance', 'Investimentos', 'Outros'];

  private readonly expenseCategories = [
    'Alimentação',
    'Moradia',
    'Energia',
    'Internet',
    'Transporte',
    'Saúde',
    'Educação',
    'Lazer',
    'Outros',
  ];

  readonly categories = computed(() =>
    this.selectedType() === 'income' ? this.incomeCategories : this.expenseCategories,
  );

  readonly amountInCents = signal(0);
  readonly formattedAmount = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    type: this.formBuilder.nonNullable.control<TransactionType>('expense', Validators.required),
    description: ['', [Validators.required, Validators.pattern(/\S/)]],
    category: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    date: [this.getToday(), Validators.required],
  });

  updateType(type: TransactionType): void {
    this.selectedType.set(type);
    this.form.controls.type.setValue(type);
    this.form.controls.category.reset();
  }

  updateAmount(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '');
    const cents = Number(digits);

    if (!Number.isSafeInteger(cents)) {
      input.value = this.formattedAmount();
      return;
    }

    const formatted = digits
      ? (cents / 100).toLocaleString('pt-BR', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : '';

    this.amountInCents.set(cents);
    this.formattedAmount.set(formatted);
    this.form.controls.amount.setValue(cents);

    input.value = formatted;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const transaction: CreateTransaction = {
      ...this.form.getRawValue(),
      description: this.form.controls.description.value.trim(),
    };

    console.log('Transaction:', transaction);
  }

  cancel(): void {
    this.form.reset();
    this.selectedType.set('expense');
    this.amountInCents.set(0);
    this.formattedAmount.set('');
    this.form.controls.date.setValue(this.getToday());
  }

  private getToday(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }
}
