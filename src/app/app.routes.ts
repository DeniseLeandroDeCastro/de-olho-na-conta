import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'transactions',
    loadComponent: () => import('./features/transactions/transactions').then((m) => m.Transactions),
  },
  {
    path: 'transactions/new',
    loadComponent: () =>
      import('./features/transactions/components/transaction-form/transaction-form').then(
        (m) => m.TransactionForm,
      ),
  },
];
