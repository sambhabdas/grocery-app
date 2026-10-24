import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import ProductImage from '../components/ProductImage';
import { formatWhen } from '../lib/catalog';
import { fetchOrdersByEmail } from '../lib/storeApi';

const ORDERS = [
  {
    id: 'FH-1001',
    date: '2023-01-01',
    status: 'delivered',
    items: [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
      { productId: 4, quantity: 1 },
    ],
  },
  {
    id: 'FH-1002',
    date: '2023-01-15',
    status: 'processing',
    items: [
      { productId: 7, quantity: 2 },
      { productId: 14, quantity: 1 },
      { productId: 3, quantity: 2 },
    ],
  },
];

const STATUS_STYLES = {
  delivered: 'bg-primary/10 text-primary',
  processing: 'bg-amber-100 text-amber-800',
  pending: 'bg-gray-100 text-gray-700',
  shipped: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-50 text-red-700',
};

function money(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function unitSuffix(unit) {
  if (!unit || unit === 'each') return '';
  return ` · per ${unit}`;
}

function orderLines(order, lookup) {
  if (Array.isArray(order.items) && order.items.some((item) => item?.name)) {
    return order.items.map((item) => ({
      product: item,
      quantity: item.quantity,
      lineTotal: Number(item.price) * item.quantity,
    }));
  }
  return (order.items || [])
    .map((line) => {
      const product = lookup(line.productId);
      if (!product) return null;
      return {
        product,
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
      };
    })
    .filter(Boolean);
}

function orderTotal(order, lookup) {
  if (order.items?.some((item) => item?.name) && Number.isFinite(Number(order.total))) {
    return Number(order.total);
  }
  return orderLines(order, lookup).reduce((sum, line) => sum + line.lineTotal, 0);
}

export default function Account() {
  const { data: session, status } = useSession();
  const { addToCart } = useCart();
  const { ready: storeReady, getVisibleProduct } = useStore();
  const [savedIds, setSavedIds] = useState([1, 7]);
  const [reorderedId, setReorderedId] = useState(null);
  const [remoteOrders, setRemoteOrders] = useState(null);

  useEffect(() => {
    if (!session?.user?.email) {
      setRemoteOrders(null);
      return undefined;
    }
    let cancelled = false;
    fetchOrdersByEmail(session.user.email)
      .then((data) => {
        if (!cancelled) setRemoteOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setRemoteOrders([]);
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user?.email]);

  const lookup = (id) => (storeReady ? getVisibleProduct(id) : null);
  const history = session?.user?.email ? remoteOrders : ORDERS;
  const historyReady = session?.user?.email ? remoteOrders !== null : storeReady;
  const historyOrders = history || [];
  const savedItems = storeReady ? savedIds.map((id) => getVisibleProduct(id)).filter(Boolean) : [];
  const spent = historyReady ? historyOrders.reduce((sum, order) => sum + orderTotal(order, lookup), 0) : 0;
  const displayName = session?.user?.name || 'Account';
  const displayEmail = session?.user?.email || '';
  const initial = (session?.user?.name || session?.user?.email || 'A').trim().charAt(0).toUpperCase();

  const reorder = (order) => {
    orderLines(order, lookup).forEach((line) => addToCart(line.product, line.quantity));
    setReorderedId(order.id);
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>Account - Fresh Harvest</title>
        <meta name="description" content="Your orders and saved items at Fresh Harvest." />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="gradient-text text-3xl font-bold">Account</h1>
          <p className="mt-1 text-sm text-gray-600">Orders, saved produce, and your profile.</p>
        </div>

        {status === 'loading' ? (
          <section className="card mb-6 flex items-center gap-4 p-5" aria-hidden="true">
            <div className="h-14 w-14 shrink-0 animate-pulse rounded-full bg-gray-100" />
            <div className="space-y-2">
              <div className="h-4 w-32 animate-pulse rounded bg-gray-100" />
              <div className="h-3 w-48 animate-pulse rounded bg-gray-100" />
            </div>
          </section>
        ) : session ? (
          <section className="card mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-semibold text-white">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold">{displayName}</p>
                {displayEmail && <p className="truncate text-sm text-gray-500">{displayEmail}</p>}
              </div>
            </div>
            <button
              type="button"
              onClick={() => signOut()}
              className="self-start rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-red-200 hover:text-red-600 sm:self-auto"
            >
              Log out
            </button>
          </section>
        ) : (
          <section className="card mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg">Sign in to your account</h2>
              <p className="mt-1 text-sm text-gray-600">
                Track orders and keep produce saved for your next shop.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/auth/login" className="btn-primary py-2 text-sm">
                Log in
              </Link>
              <Link href="/auth/signup" className="btn-outline py-2 text-sm">
                Sign up
              </Link>
            </div>
          </section>
        )}

        <div className="mb-6 grid grid-cols-3 gap-3">
          {[
            ['Orders', historyReady ? String(historyOrders.length) : '…'],
            ['Spent', money(spent)],
            ['Saved', String(savedItems.length)],
          ].map(([label, value]) => (
            <div key={label} className="card px-3 py-3 sm:px-4">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</p>
              <p className="mt-1 text-lg font-bold text-primary sm:text-2xl">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-3">
          <section className="space-y-4 lg:col-span-2">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl">Order history</h2>
              <p className="text-sm text-gray-500">
                {historyReady ? `${historyOrders.length} ${historyOrders.length === 1 ? 'order' : 'orders'}` : 'Loading'}
              </p>
            </div>

            {!historyReady ? (
              <div className="flex justify-center py-16">
                <div className="spinner" />
              </div>
            ) : historyOrders.length === 0 ? (
              <div className="card px-6 py-14 text-center">
                <h3 className="text-lg">No orders yet</h3>
                <p className="mt-2 text-sm text-gray-600">Your past deliveries will show up here.</p>
                <Link href="/shop" className="btn-primary mt-6 inline-flex">
                  Start shopping
                </Link>
              </div>
            ) : (
              historyOrders.map((order) => {
                const lines = orderLines(order, lookup);
                const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
                return (
                  <article key={order.id} className="card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">Order {order.id}</p>
                        <p className="mt-0.5 text-sm text-gray-500">{formatWhen(order.createdAt || order.date)}</p>
                      </div>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          STATUS_STYLES[order.status] || 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>

                    <ul className="mt-3 divide-y divide-gray-100">
                      {lines.map((line) => (
                        <li key={line.product.id} className="flex items-center gap-3 py-3">
                          <Link
                            href={`/product/${line.product.id}`}
                            className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-[#f4f7f2]"
                          >
                            <ProductImage product={line.product} />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              href={`/product/${line.product.id}`}
                              className="block truncate font-medium hover:text-primary"
                            >
                              {line.product.name}
                            </Link>
                            <p className="text-xs text-gray-500">
                              {line.quantity} × {money(line.product.price)}
                              {unitSuffix(line.product.unit)}
                            </p>
                          </div>
                          <p className="shrink-0 text-sm font-semibold">{money(line.lineTotal)}</p>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                      <p className="text-sm text-gray-600">
                        Total <span className="text-base font-bold text-primary">{money(total)}</span>
                      </p>
                      <div className="flex items-center gap-3">
                        {reorderedId === order.id && (
                          <Link href="/cart" className="text-sm font-medium text-primary hover:text-secondary">
                            View cart
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => reorder(order)}
                          className="btn-primary px-4 py-2 text-sm"
                        >
                          Reorder
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </section>

          <aside className="card h-fit p-5 lg:sticky lg:top-24">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-xl">Saved items</h2>
              <Link href="/shop" className="text-sm font-medium text-primary hover:text-secondary">
                Shop
              </Link>
            </div>

            {savedItems.length === 0 ? (
              <div className="px-2 py-10 text-center">
                <p className="text-sm text-gray-600">Nothing saved yet.</p>
                <Link href="/shop" className="btn-outline mt-4 inline-flex py-2 text-sm">
                  Browse the shop
                </Link>
              </div>
            ) : (
              <ul className="mt-2 divide-y divide-gray-100">
                {savedItems.map((product) => (
                  <li key={product.id} className="flex gap-3 py-4">
                    <Link
                      href={`/product/${product.id}`}
                      className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#f4f7f2]"
                    >
                      <ProductImage product={product} />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${product.id}`}
                        className="block truncate font-medium hover:text-primary"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-sm font-semibold text-primary">{money(product.price)}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => addToCart(product, 1)}
                          className="text-sm font-semibold text-primary hover:text-secondary"
                        >
                          Add to cart
                        </button>
                        <button
                          type="button"
                          onClick={() => setSavedIds((ids) => ids.filter((id) => id !== product.id))}
                          className="text-sm font-medium text-gray-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
