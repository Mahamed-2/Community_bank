import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { accountsApi, transactionsApi, extractErrorMessage } from '../api';
import type { AccountDetail } from '../types';
import Alert from '../components/Alert';
import ConfirmModal from '../components/ConfirmModal';
import AddTransactionModal from '../components/AddTransactionModal';

export default function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const accountId = parseInt(id ?? '0');

  const [account, setAccount] = useState<AccountDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(
    (location.state as { successMessage?: string })?.successMessage ?? null
  );
  const [deleteTxId, setDeleteTxId] = useState<number | null>(null);
  const [deletingTx, setDeletingTx] = useState(false);
  const [showAddTx, setShowAddTx] = useState(false);

  const fetchAccount = async () => {
    try {
      setLoading(true);
      const data = await accountsApi.getById(accountId);
      setAccount(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAccount(); }, [accountId]);

  const handleDeleteTransaction = async () => {
    if (deleteTxId === null) return;
    try {
      setDeletingTx(true);
      await transactionsApi.delete(deleteTxId);
      setSuccess('Transaktionen har tagits bort.');
      setDeleteTxId(null);
      await fetchAccount(); // Refresh to get updated balance
    } catch (err) {
      setError(extractErrorMessage(err));
      setDeleteTxId(null);
    } finally {
      setDeletingTx(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <span>Laddar kontodetaljer...</span>
      </div>
    );
  }

  if (error && !account) {
    return (
      <div>
        <Alert message={error} />
        <Link to="/accounts" className="btn btn-secondary">← Tillbaka till konton</Link>
      </div>
    );
  }

  if (!account) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/accounts" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}>
            ← Tillbaka till konton
          </Link>
          <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
            {account.ownerName}
          </h1>
          <span className="account-number" style={{ marginTop: '0.5rem', display: 'inline-block' }}>
            {account.accountNumber}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to={`/accounts/${accountId}/edit`} className="btn btn-secondary" id="edit-account-btn">
            ✏️ Redigera
          </Link>
          <button
            className="btn btn-success"
            id="add-transaction-btn"
            onClick={() => setShowAddTx(true)}
          >
            ➕ Transaktion
          </button>
        </div>
      </div>

      {error && <Alert message={error} onDismiss={() => setError(null)} />}
      {success && <Alert message={success} type="success" onDismiss={() => setSuccess(null)} />}

      {/* Balance Card */}
      <div className="stats-grid" style={{ marginBottom: '1.75rem' }}>
        <div className="stat-card">
          <div className="stat-icon emerald">💰</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#6ee7b7' }}>
              {account.balance.toLocaleString('sv-SE', { style: 'currency', currency: 'SEK' })}
            </div>
            <div className="stat-label">Nuvarande Saldo</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🔄</div>
          <div className="stat-info">
            <div className="stat-value" style={{ color: '#93c5fd' }}>
              {account.transactions.length}
            </div>
            <div className="stat-label">Antal Transaktioner</div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="table-container">
        <div className="table-header">
          <h2 className="table-title">📋 Transaktionshistorik</h2>
        </div>
        {account.transactions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>Inga transaktioner för detta konto</p>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddTx(true)}>
              Lägg till transaktion
            </button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Beskrivning</th>
                <th>Belopp</th>
                <th>Datum</th>
                <th>Åtgärd</th>
              </tr>
            </thead>
            <tbody>
              {[...account.transactions]
                .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
                .map(tx => (
                  <tr key={tx.id}>
                    <td style={{ color: 'var(--text-primary)' }}>
                      {tx.description || <em style={{ opacity: 0.5 }}>Ingen beskrivning</em>}
                    </td>
                    <td>
                      <span className={tx.amount >= 0 ? 'amount-positive' : 'amount-negative'}>
                        {tx.amount >= 0 ? '+' : ''}
                        {tx.amount.toLocaleString('sv-SE', { style: 'currency', currency: 'SEK' })}
                      </span>
                    </td>
                    <td>
                      {new Date(tx.transactionDate).toLocaleDateString('sv-SE', {
                        year: 'numeric', month: 'short', day: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        id={`delete-tx-${tx.id}`}
                        onClick={() => setDeleteTxId(tx.id)}
                        title="Ta bort transaktion"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>

      {deleteTxId !== null && (
        <ConfirmModal
          title="Ta bort transaktion"
          message="Är du säker? Kontots saldo kommer att återställas. Detta kan inte ångras."
          onConfirm={handleDeleteTransaction}
          onCancel={() => setDeleteTxId(null)}
          loading={deletingTx}
        />
      )}

      {showAddTx && (
        <AddTransactionModal
          accountId={accountId}
          onSuccess={async () => {
            setShowAddTx(false);
            setSuccess('Transaktionen har lagts till!');
            await fetchAccount();
          }}
          onClose={() => setShowAddTx(false)}
        />
      )}
    </div>
  );
}
