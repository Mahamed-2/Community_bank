import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { accountsApi, transactionsApi, extractErrorMessage } from '../api';
import type { Account, Transaction } from '../types';
import Alert from '../components/Alert';

export default function Dashboard() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [acc, tx] = await Promise.all([
          accountsApi.getAll(),
          transactionsApi.getAll(),
        ]);
        setAccounts(acc);
        setTransactions(tx);
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
  const recentTx = [...transactions]
    .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
    .slice(0, 5);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <span>Laddar dashboard...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📊 Dashboard</h1>
          <p className="page-subtitle">Översikt av alla konton och transaktioner</p>
        </div>
        <Link to="/accounts/new" className="btn btn-primary" id="dashboard-create-account-btn">
          ➕ Nytt Konto
        </Link>
      </div>

      {error && <Alert message={error} onDismiss={() => setError(null)} />}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">💳</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#93c5fd' }}>{accounts.length}</div>
            <div className="stat-label">Totala Konton</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon emerald">💰</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#6ee7b7' }}>
              {totalBalance.toLocaleString('sv-SE', { style: 'currency', currency: 'SEK' })}
            </div>
            <div className="stat-label">Total Saldo</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon cyan">🔄</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#67e8f9' }}>{transactions.length}</div>
            <div className="stat-label">Totala Transaktioner</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">📈</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#fcd34d' }}>
              {accounts.length > 0
                ? (totalBalance / accounts.length).toLocaleString('sv-SE', {
                    style: 'currency',
                    currency: 'SEK',
                    maximumFractionDigits: 0,
                  })
                : '—'}
            </div>
            <div className="stat-label">Genomsnittligt Saldo</div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="table-container">
        <div className="table-header">
          <h2 className="table-title">🕐 Senaste Transaktioner</h2>
          <Link to="/accounts" className="btn btn-secondary btn-sm">
            Visa alla konton →
          </Link>
        </div>
        {recentTx.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>Inga transaktioner ännu</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Beskrivning</th>
                <th>Konto</th>
                <th>Belopp</th>
                <th>Datum</th>
              </tr>
            </thead>
            <tbody>
              {recentTx.map(tx => (
                <tr key={tx.id}>
                  <td style={{ color: 'var(--text-primary)' }}>
                    {tx.description || <em style={{ opacity: 0.5 }}>Ingen beskrivning</em>}
                  </td>
                  <td>
                    <span className="account-number">{tx.accountNumber || `#${tx.accountId}`}</span>
                  </td>
                  <td>
                    <span className={tx.amount >= 0 ? 'amount-positive' : 'amount-negative'}>
                      {tx.amount >= 0 ? '+' : ''}
                      {tx.amount.toLocaleString('sv-SE', { style: 'currency', currency: 'SEK' })}
                    </span>
                  </td>
                  <td>
                    {new Date(tx.transactionDate).toLocaleDateString('sv-SE', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
