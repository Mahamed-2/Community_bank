import { useState } from 'react';
import { transactionsApi, extractErrorMessage } from '../api';
import Alert from './Alert';

interface AddTransactionModalProps {
  accountId: number;
  onSuccess: () => void;
  onClose: () => void;
}

export default function AddTransactionModal({
  accountId,
  onSuccess,
  onClose,
}: AddTransactionModalProps) {
  const [form, setForm] = useState({ amount: '', description: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    const amt = parseFloat(form.amount);
    if (form.amount === '' || isNaN(amt)) newErrors.amount = 'Ange ett giltigt belopp.';
    else if (amt === 0) newErrors.amount = 'Beloppet kan inte vara noll.';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setLoading(true);
      setApiError(null);
      await transactionsApi.create({
        amount: parseFloat(form.amount),
        description: form.description.trim(),
        accountId,
      });
      onSuccess();
    } catch (err) {
      setApiError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2 className="modal-title">➕ Ny Transaktion</h2>

        {apiError && <Alert message={apiError} onDismiss={() => setApiError(null)} />}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="tx-amount">
              Belopp (SEK) — positivt = insättning, negativt = uttag
            </label>
            <input
              id="tx-amount"
              className={`form-control${errors.amount ? ' error-input' : ''}`}
              type="number"
              step="0.01"
              placeholder="t.ex. 500 eller -200"
              value={form.amount}
              onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
            />
            {errors.amount && <p className="form-error">{errors.amount}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="tx-desc">Beskrivning (valfritt)</label>
            <input
              id="tx-desc"
              className="form-control"
              type="text"
              placeholder="t.ex. Hyra juli, Lön"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="form-actions">
            <button
              id="submit-add-transaction"
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? '⏳ Lägger till...' : '✅ Lägg till'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Avbryt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
