import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useStore } from '../../context/StoreContext';
import { formatWhen, money } from '../../lib/catalog';
import { apiError, fetchOrders } from '../../lib/storeApi';

export default function PaymentsPanel() {
  const { data: session } = useSession();
  const { settings, saveCatalogPatch } = useStore();
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!session?.accessToken) return undefined;
    let cancelled = false;
    fetchOrders(session.accessToken)
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  const toggle = async (id) => {
    const payments = {
      ...settings.payments,
      [id]: { ...settings.payments[id], enabled: !settings.payments[id].enabled },
    };
    if (!Object.values(payments).some((method) => method.enabled)) {
      setError('Keep at least one payment method available at checkout.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveCatalogPatch({ settings: { ...settings, payments } });
    } catch (err) {
      setError(apiError(err, 'Could not update payment methods'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h2 className="text-lg">Accepted at checkout</h2>
        <p className="mt-1 text-sm text-gray-600">
          Card numbers are checked on the form. Only the last four digits are kept with the order.
        </p>
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <ul className="mt-4 divide-y divide-gray-100">
          {Object.entries(settings.payments || {}).map(([id, method]) => (
            <li key={id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium">{method.label}</p>
                <p className="text-sm text-gray-500">{method.enabled ? 'Shown at checkout' : 'Hidden from checkout'}</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => toggle(id)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium ${
                  method.enabled ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {method.enabled ? 'On' : 'Off'}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-5">
        <h2 className="text-lg">Payment records</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-gray-600">Payments appear here after a checkout.</p>
        ) : (
          <ul className="mt-3 divide-y divide-gray-100">
            {orders.map((order) => (
              <li key={order.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium">{order.id}</p>
                  <p className="text-gray-500">
                    {settings.payments?.[order.payment?.method]?.label || order.payment?.method}
                    {order.payment?.last4 ? ` · **** ${order.payment.last4}` : ''}
                    {' · '}
                    {formatWhen(order.createdAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{money(order.total)}</p>
                  <p className="capitalize text-gray-500">{order.status}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
