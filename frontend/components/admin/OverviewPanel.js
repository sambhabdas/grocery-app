import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useStore } from '../../context/StoreContext';
import { fetchOrders, apiError } from '../../lib/storeApi';
import { formatWhen, money } from '../../lib/catalog';

export default function OverviewPanel({ onOpen }) {
  const { data: session } = useSession();
  const { products, categories, settings, visibleProducts } = useStore();
  const [orders, setOrders] = useState([]);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    if (!session?.accessToken) return undefined;
    let cancelled = false;
    fetchOrders(session.accessToken)
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((error) => {
        if (!cancelled) setOrderError(apiError(error, 'Could not load orders'));
      });
    return () => {
      cancelled = true;
    };
  }, [session?.accessToken]);

  const revenue = orders
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
  const lowStock = products.filter((product) => product.active !== false && product.stock <= 5);
  const openCategories = categories.filter((category) => category.active).length;
  const enabledPayments = Object.values(settings.payments || {}).filter((method) => method.enabled).length;

  const stats = [
    ['On the shop', String(visibleProducts.length), 'products'],
    ['Aisles open', String(openCategories), 'categories'],
    ['Orders', String(orders.length), 'orders'],
    ['Revenue', money(revenue), 'orders'],
    ['Tax', `${settings.taxRate}%`, 'tax'],
    ['Payments', String(enabledPayments), 'payments'],
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map(([label, value, tab]) => (
          <button
            key={label}
            type="button"
            onClick={() => onOpen(tab)}
            className="card px-4 py-4 text-left transition hover:border-primary/30"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
            <p className="mt-1 text-2xl font-bold text-primary">{value}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg">Low stock</h2>
            <button type="button" onClick={() => onOpen('products')} className="text-sm font-medium text-primary">
              Manage
            </button>
          </div>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-gray-600">Every listed product has more than 5 in stock.</p>
          ) : (
            <ul className="mt-3 divide-y divide-gray-100">
              {lowStock.slice(0, 6).map((product) => (
                <li key={product.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium">{product.name}</span>
                  <span className={product.stock === 0 ? 'font-semibold text-red-600' : 'text-amber-700'}>
                    {product.stock === 0 ? 'Sold out' : `${product.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg">Recent orders</h2>
            <button type="button" onClick={() => onOpen('orders')} className="text-sm font-medium text-primary">
              View all
            </button>
          </div>
          {orderError ? (
            <p className="mt-4 text-sm text-red-700">{orderError}</p>
          ) : orders.length === 0 ? (
            <p className="mt-4 text-sm text-gray-600">New checkouts will show up here.</p>
          ) : (
            <ul className="mt-3 divide-y divide-gray-100">
              {orders.slice(0, 5).map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium">{order.id}</p>
                    <p className="text-gray-500">{order.customer?.name} · {formatWhen(order.createdAt)}</p>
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
    </div>
  );
}
