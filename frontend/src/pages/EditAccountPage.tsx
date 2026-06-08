import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { accountsApi, extractErrorMessage } from '../api';
import Alert from '../components/Alert';

export default function EditAccountPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const accountId = parseInt(id ?? '0');

  const [ownerName, setOwnerName] = useState('');
  const [currentName, setCurrentName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState('');

  useEffect(() => {
    accountsApi.getById(accountId)
      .then(acc => {
        setOwnerName(acc.ownerName);
        setCurrentName(acc.ownerName);
      })
      .catch(err => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [accountId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerName.trim()) {
      setFieldError('Ägarens namn får inte vara tomt.');
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await accountsApi.update(accountId, { ownerName: ownerName.trim() });
      navigate(`/accounts/${accountId}`, {
        state: { successMessage: 'Kontouppgifterna har uppdaterats!' },
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner" />
        <span>Laddar konto...</span>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 520 }}>
      <div className="page-header">
        <div>
          <Link
            to={`/accounts/${accountId}`}
            style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textDecoration: 'none' }}
          >
            ← Tillbaka
          </Link>
          <h1 className="page-title" style={{ marginTop: '0.5rem' }}>
            ✏️ Redigera Konto
          </h1>
          <p className="page-subtitle">Uppdatera uppgifterna för {currentName}</p>
        </div>
      </div>

      {error && <Alert message={error} onDismiss={() => setError(null)} />}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="edit-owner-name">Kontoägarens namn</label>
            <input
              id="edit-owner-name"
              className={`form-control${fieldError ? ' error-input' : ''}`}
              type="text"
              value={ownerName}
              onChange={e => { setOwnerName(e.target.value); setFieldError(''); }}
              placeholder="Ägarens fullständiga namn"
            />
            {fieldError && <p className="form-error">{fieldError}</p>}
          </div>

          <div className="form-actions">
            <button
              id="submit-edit-account"
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? '⏳ Sparar...' : '💾 Spara ändringar'}
            </button>
            <Link to={`/accounts/${accountId}`} className="btn btn-secondary">Avbryt</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
