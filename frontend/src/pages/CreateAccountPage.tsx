import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { accountsApi, extractErrorMessage } from '../api';
import Alert from '../components/Alert';

export default function CreateAccountPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    accountNumber: '',
    ownerName: '',
    initialBalance: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.accountNumber.trim()) newErrors.accountNumber = 'Kontonummer krävs.';
    if (!form.ownerName.trim()) newErrors.ownerName = 'Ägarens namn krävs.';
    const bal = parseFloat(form.initialBalance);
    if (form.initialBalance === '' || isNaN(bal)) newErrors.initialBalance = 'Ange ett giltigt belopp.';
    if (!isNaN(bal) && bal < 0) newErrors.initialBalance = 'Startbalans kan inte vara negativ.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setLoading(true);
      setApiError(null);
      const created = await accountsApi.create({
        accountNumber: form.accountNumber.trim(),
        ownerName: form.ownerName.trim(),
        initialBalance: parseFloat(form.initialBalance),
      });
      navigate(`/accounts/${created.id}`, { state: { successMessage: 'Kontot skapades!' } });
    } catch (err) {
      setApiError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 560 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">➕ Skapa Konto</h1>
          <p className="page-subtitle">Fyll i uppgifterna för det nya kontot</p>
        </div>
      </div>

      {apiError && <Alert message={apiError} onDismiss={() => setApiError(null)} />}

      <div className="card">
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="accountNumber">Kontonummer</label>
            <input
              id="accountNumber"
              className={`form-control${errors.accountNumber ? ' error-input' : ''}`}
              type="text"
              placeholder="t.ex. SE1234567890"
              value={form.accountNumber}
              onChange={e => setForm(f => ({ ...f, accountNumber: e.target.value }))}
            />
            {errors.accountNumber && <p className="form-error">{errors.accountNumber}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="ownerName">Kontoägarens namn</label>
            <input
              id="ownerName"
              className={`form-control${errors.ownerName ? ' error-input' : ''}`}
              type="text"
              placeholder="t.ex. Anna Lindström"
              value={form.ownerName}
              onChange={e => setForm(f => ({ ...f, ownerName: e.target.value }))}
            />
            {errors.ownerName && <p className="form-error">{errors.ownerName}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="initialBalance">Startbalans (SEK)</label>
            <input
              id="initialBalance"
              className={`form-control${errors.initialBalance ? ' error-input' : ''}`}
              type="number"
              step="0.01"
              min="0"
              placeholder="t.ex. 5000.00"
              value={form.initialBalance}
              onChange={e => setForm(f => ({ ...f, initialBalance: e.target.value }))}
            />
            {errors.initialBalance && <p className="form-error">{errors.initialBalance}</p>}
          </div>

          <div className="form-actions">
            <button
              id="submit-create-account"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? '⏳ Skapar...' : '✅ Skapa Konto'}
            </button>
            <Link to="/accounts" className="btn btn-secondary">Avbryt</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
