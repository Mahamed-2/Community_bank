import axios, { AxiosError } from 'axios';
import type {
  Account,
  AccountDetail,
  Transaction,
  CreateAccountRequest,
  UpdateAccountRequest,
  CreateTransactionRequest,
} from '../types';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// ─── Error extraction helper ─────────────────────────────────────────────────
export function extractErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response?.data?.detail) return error.response.data.detail;
    if (error.response?.data?.title) return error.response.data.title;
    if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
      return 'Kunde inte nå servern. Försök igen senare.';
    }
  }
  return 'Ett oväntat fel uppstod. Försök igen senare.';
}

// ─── Accounts API ─────────────────────────────────────────────────────────────
export const accountsApi = {
  getAll: (): Promise<Account[]> =>
    apiClient.get<Account[]>('/accounts').then(r => r.data),

  getById: (id: number): Promise<AccountDetail> =>
    apiClient.get<AccountDetail>(`/accounts/${id}`).then(r => r.data),

  create: (data: CreateAccountRequest): Promise<Account> =>
    apiClient.post<Account>('/accounts', data).then(r => r.data),

  update: (id: number, data: UpdateAccountRequest): Promise<Account> =>
    apiClient.put<Account>(`/accounts/${id}`, data).then(r => r.data),

  delete: (id: number): Promise<void> =>
    apiClient.delete(`/accounts/${id}`).then(() => undefined),
};

// ─── Transactions API ─────────────────────────────────────────────────────────
export const transactionsApi = {
  getAll: (): Promise<Transaction[]> =>
    apiClient.get<Transaction[]>('/transactions').then(r => r.data),

  getByAccountId: (accountId: number): Promise<Transaction[]> =>
    apiClient.get<Transaction[]>(`/transactions/account/${accountId}`).then(r => r.data),

  create: (data: CreateTransactionRequest): Promise<Transaction> =>
    apiClient.post<Transaction>('/transactions', data).then(r => r.data),

  delete: (id: number): Promise<void> =>
    apiClient.delete(`/transactions/${id}`).then(() => undefined),
};
