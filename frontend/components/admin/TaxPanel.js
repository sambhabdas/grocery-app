import { useEffect, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { apiError } from '../../lib/storeApi';

export default function TaxPanel() {
  const { settings, saveCatalogPatch } = useStore();
  const [draft, setDraft] = useState(settings);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const save = async (event) => {
    event.preventDefault();
    const taxRate = Number(draft.taxRate);
    const deliveryFee = Number(draft.deliveryFee);
    const freeDeliveryAt = Number(draft.freeDeliveryAt);
    if (!Number.isFinite(taxRate) || taxRate < 0 || taxRate > 50) {
      setError('Tax must be between 0 and 50 percent');
      return;
    }
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0 || !Number.isFinite(freeDeliveryAt) || freeDeliveryAt < 0) {
      setError('Enter valid delivery amounts');
      return;
    }
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      await saveCatalogPatch({
        settings: { ...settings, taxRate, deliveryFee, freeDeliveryAt },
      });
      setSaved(true);
    } catch (err) {
      setError(apiError(err, 'Could not save checkout settings'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="card max-w-xl space-y-4 p-5">
      <div>
        <h2 className="text-lg">Tax and delivery</h2>
        <p className="mt-1 text-sm text-gray-600">The cart and checkout use these amounts on the next order.</p>
      </div>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {saved && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-primary">Saved. New checkouts use these rates.</p>}
      <label className="block">
        <span className="form-label">Sales tax (%)</span>
        <input className="input-field" type="number" min="0" max="50" step="0.01" value={draft.taxRate} onChange={(event) => setDraft({ ...draft, taxRate: event.target.value })} />
      </label>
      <label className="block">
        <span className="form-label">Delivery fee ($)</span>
        <input className="input-field" type="number" min="0" step="0.01" value={draft.deliveryFee} onChange={(event) => setDraft({ ...draft, deliveryFee: event.target.value })} />
      </label>
      <label className="block">
        <span className="form-label">Free delivery from ($)</span>
        <input className="input-field" type="number" min="0" step="0.01" value={draft.freeDeliveryAt} onChange={(event) => setDraft({ ...draft, freeDeliveryAt: event.target.value })} />
      </label>
      <button type="submit" className="btn-primary px-4 py-2 text-sm" disabled={saving}>
        {saving ? 'Saving…' : 'Save tax and delivery'}
      </button>
    </form>
  );
}
