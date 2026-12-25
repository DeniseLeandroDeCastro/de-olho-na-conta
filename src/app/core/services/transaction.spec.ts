import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { TransactionService } from './transaction';
import { Transaction, CreateTransaction } from '../models/transaction';

describe('TransactionService', () => {
  let service: TransactionService;
  let httpMock: HttpTestingController;

  const apiUrl = 'http://localhost:3000/transactions';

  const mockTransactions: Transaction[] = [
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
  ];

  const newTransaction: CreateTransaction = {
    description: 'Farmácia',
    category: 'Saúde',
    amount: 8500,
    type: 'expense',
    date: '2026-12-25',
  };

  const createdTransaction: Transaction = {
    id: '3',
    ...newTransaction,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(TransactionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create the service', () => {
    expect(service).toBeTruthy();
  });

  it('should perform a GET request', () => {
    service.getTransactions().subscribe();

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('GET');

    request.flush([]);
  });

  it('should return transactions', () => {
    service.getTransactions().subscribe((transactions) => {
      expect(transactions).toEqual(mockTransactions);
      expect(transactions.length).toBe(2);
    });

    const request = httpMock.expectOne(apiUrl);

    request.flush(mockTransactions);
  });

  it('should return an empty list', () => {
    service.getTransactions().subscribe((transactions) => {
      expect(transactions).toEqual([]);
    });

    const request = httpMock.expectOne(apiUrl);

    request.flush([]);
  });

  it('should propagate an HTTP error', () => {
    service.getTransactions().subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(500);
      },
    });

    const request = httpMock.expectOne(apiUrl);

    request.flush('Internal Server Error', {
      status: 500,
      statusText: 'Internal Server Error',
    });
  });

  it('should perform a POST request', () => {
    service.createTransaction(newTransaction).subscribe();

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.method).toBe('POST');

    request.flush(createdTransaction);
  });

  it('should send the transaction data without an id', () => {
    service.createTransaction(newTransaction).subscribe();

    const request = httpMock.expectOne(apiUrl);

    expect(request.request.body).toEqual(newTransaction);
    expect(request.request.body.id).toBeUndefined();

    request.flush(createdTransaction);
  });

  it('should return the created transaction with an id', () => {
    service.createTransaction(newTransaction).subscribe((transaction) => {
      expect(transaction).toEqual(createdTransaction);
      expect(transaction.id).toBe('3');
    });

    const request = httpMock.expectOne(apiUrl);

    request.flush(createdTransaction, {
      status: 201,
      statusText: 'Created',
    });
  });

  it('should propagate an HTTP error when creating a transaction', () => {
    service.createTransaction(newTransaction).subscribe({
      next: () => {
        throw new Error('Expected an HTTP error');
      },
      error: (error) => {
        expect(error.status).toBe(500);
      },
    });

    const request = httpMock.expectOne(apiUrl);

    request.flush('Internal Server Error', {
      status: 500,
      statusText: 'Internal Server Error',
    });
  });
});
