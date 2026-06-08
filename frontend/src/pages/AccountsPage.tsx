import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { accountsApi, extractErrorMessage } from '../api';
import type { Account } from '../types';
import Alert from '../components/Alert';
import ConfirmModal from '../components/ConfirmModal';

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Account | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await accountsApi.getAll();
      setAccounts(data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAccounts(); }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await accountsApi.delete(deleteTarget.id);
      setAccounts(prev => prev.filter(a => a.id !== deleteTarget.id));
      setSuccess(`Kontot "${deleteTarget.ownerName}" har tagits bort.`);
      setDeleteTarget(null);
    } catch (err) {
      setError(extractErrorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <span>Laddar konton...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">💳 Konton</h1>
          <p className="page-subtitle">{accounts.length} konton totalt</p>
        </div>
        <Link to="/accounts/new" className="btn btn-primary" id="create-account-btn">
          ➕ Skapa Konto
        </Link>
      </div>

      {error && <Alert message={error} onDismiss={() => setError(null)} />}
      {success && <Alert message={success} type="success" onDismiss={() => setSuccess(null)} />}

      <div className="table-container">
        {accounts.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🏦</span>
            <p>Inga konton hittades</p>
            <Link to="/accounts/new" className="btn btn-primary btn-sm">
              Skapa första kontot
            </Link>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Kontonummer</th>
                <th>Kontoägare</th>
                <th>Saldo</th>
                <th>Transaktioner</th>
                <th>Åtgärder</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map(account => (
                <tr key={account.id}>
                  <td>
                    <span className="account-number">{account.accountNumber}</span>
                  </td>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                    {account.ownerName}
                  </td>
                  <td>
                    <span className={account.balance >= 0 ? 'amount-positive' : 'amount-negative'}>
                      {account.balance.toLocaleString('sv-SE', {
                        style: 'currency',
                        currency: 'SEK',
                      })}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-blue">{account.transactionCount} st</span>
                  </td>
                  <td>
                    <div className="actions-row">
                      <Link
                        to={`/accounts/${account.id}`}
                        className="btn btn-secondary btn-sm"
                        id={`view-account-${account.id}`}
                        title="Visa detaljer"
                      >
                        👁️ Visa
                      </Link>
                      <Link
                        to={`/accounts/${account.id}/edit`}
                        className="btn btn-secondary btn-sm"
                        id={`edit-account-${account.id}`}
                        title="Redigera"
                      >
                        ✏️ Redigera
                      </Link>
                      <button
                        className="btn btn-danger btn-sm"
                        id={`delete-account-${account.id}`}
                        onClick={() => setDeleteTarget(account)}
                        title="Ta bort"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {deleteTarget && (
        <ConfirmModal
          title="Ta bort konto"
          message={`Är du säker på att du vill ta bort kontot "${deleteTarget.ownerName}" (${deleteTarget.accountNumber})? Alla transaktioner kopplade till kontot kommer också att tas bort. Detta kan inte ångras.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
}
