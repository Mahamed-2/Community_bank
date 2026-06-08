// TypeScript interfaces matching the backend DTOs

export interface Account {
  id: number;
  accountNumber: string;
  ownerName: string;
  balance: number;
  transactionCount: number;
}

export interface AccountDetail extends Omit<Account, 'transactionCount'> {
  transactions: Transaction[];
}

export interface Transaction {
  id: number;
  amount: number;
  transactionDate: string;
  description: string;
  accountId: number;
  accountNumber: string;
}

export interface CreateAccountRequest {
  accountNumber: string;
  ownerName: string;
  initialBalance: number;
}

export interface UpdateAccountRequest {
  ownerName: string;
}

export interface CreateTransactionRequest {
  amount: number;
  description: string;
  accountId: number;
}

export interface ApiError {
  status: number;
  title: string;
  detail: string;
  timestamp: string;
}
