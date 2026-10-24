import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { ORDER_STATUSES, formatWhen, money } from '../../lib/catalog';
import { apiError, fetchOrders, updateOrderStatus } from '../../lib/storeApi';

const PAYMENT_LABELS = {
  card: 'Card',
  cash: 'Cash on delivery',
  upi: 'UPI',
};

export default function OrdersPanel() {
  const { data: session } = useSession();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const load = () => {
    if (!session?.accessToken) {
      setLoading(false);
      setError('Sign out and log in again to manage orders');
      return;
    }
    setLoading(true);
    fetchOrders(session.accessToken)
      .then((data) => {
        setOrders(data);
        setError('');
      })
      .catch((err) => setError(apiError(err, 'Could not load orders')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [session?.accessToken]);

  const changeStatus = async (order, nextStatus) => {
    setSavingId(order.id);
    setError('');
    try {
      const updated = await updateOrderStatus(order.id, nextStatus, session.accessToken);
      setOrders((current) => current.map((item) => (item.id === order.id ? updated : item)));
    } catch (err) {
      setError(apiError(err, 'Could not update the order'));
    } finally {
      setSavingId(null);
    }
  };

  const visible = orders.filter((order) => !status || order.status === status);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600">Checkouts placed on the shop. Cancelling an order returns its stock.</p>
        <select className="input-field sm:max-w-[200px]" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {loading ? (
        <div className="flex justify-center py-16"><div className="spinner" /></div>
      ) : visible.length === 0 ? (
        <div className="card px-6 py-14 text-center text-sm text-gray-600">No orders yet.</div>
      ) : (
        <ul className="space-y-3">
          {visible.map((order) => (
            <li key={order.id} className="card p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" className="text-left" onClick={() => setOpenId(openId === order.id ? null : order.id)}>
                  <p className="font-semibold">{order.id}</p>
                  <p className="text-sm text-gray-500">
                    {order.customer?.name} · {formatWhen(order.createdAt)} · {money(order.total)}
                  </p>
                </button>
                <select
                  className="input-field capitalize sm:max-w-[180px]"
                  value={order.status}
                  disabled={savingId === order.id}
                  onChange={(event) => changeStatus(order, event.target.value)}
                >
                  {ORDER_STATUSES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>
              {openId === order.id && (
                <div className="mt-4 border-t border-gray-100 pt-4 text-sm">
                  <p>{order.customer?.address}, {order.customer?.city} {order.customer?.zipCode}</p>
                  <p className="text-gray-500">{order.customer?.email}</p>
                  <p className="mt-2">
                    {PAYMENT_LABELS[order.payment?.method] || order.payment?.method}
                    {order.payment?.last4 ? ` · **** ${order.payment.last4}` : ''}
                    {order.payment?.upiId ? ` · ${order.payment.upiId}` : ''}
                  </p>
                  <ul className="mt-3 space-y-1">
                    {order.items.map((item) => (
                      <li key={`${order.id}-${item.id}`} className="flex justify-between gap-3">
                        <span>{item.quantity} × {item.name}</span>
                        <span>{money(item.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-3 space-y-1 border-t border-gray-100 pt-3">
                    <div className="flex justify-between"><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
                    <div className="flex justify-between"><dt>Delivery</dt><dd>{order.delivery ? money(order.delivery) : 'Free'}</dd></div>
                    <div className="flex justify-between"><dt>Tax ({order.taxRate}%)</dt><dd>{money(order.tax)}</dd></div>
                    <div className="flex justify-between font-semibold"><dt>Total</dt><dd>{money(order.total)}</dd></div>
                  </dl>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
