import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../lib/catalog';
import { useStore } from '../context/StoreContext';
import OverviewPanel from '../components/admin/OverviewPanel';
import ProductsPanel from '../components/admin/ProductsPanel';
import CategoriesPanel from '../components/admin/CategoriesPanel';
import OrdersPanel from '../components/admin/OrdersPanel';
import TaxPanel from '../components/admin/TaxPanel';
import PaymentsPanel from '../components/admin/PaymentsPanel';
import AccountsPanel from '../components/admin/AccountsPanel';

const TABS = [
  ['overview', 'Overview'],
  ['products', 'Products'],
  ['categories', 'Categories'],
  ['orders', 'Orders'],
  ['tax', 'Tax & delivery'],
  ['payments', 'Payments'],
  ['accounts', 'Accounts'],
];

function Gate({ title, children }) {
  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>Admin - Fresh Harvest</title>
      </Head>
      <main className="container mx-auto flex min-h-[70vh] items-center justify-center px-4 py-10">
        <div className="card w-full max-w-md p-6 text-center">
          <h1 className="text-2xl">{title}</h1>
          <div className="mt-3 text-sm text-gray-600">{children}</div>
        </div>
      </main>
    </div>
  );
}

export default function AdminPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { ready, offline } = useStore();
  const requested = typeof router.query.tab === 'string' ? router.query.tab : 'overview';
  const tab = TABS.some(([id]) => id === requested) ? requested : 'overview';

  const openTab = (next) => {
    router.push({ pathname: '/admin', query: next === 'overview' ? {} : { tab: next } }, undefined, { shallow: true });
  };

  if (status === 'loading' || !ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background pt-16">
        <div className="spinner" />
      </div>
    );
  }

  if (!session) {
    return (
      <Gate title="Store admin">
        <p>Sign in with the store admin account to manage products, checkout, and customers.</p>
        <div className="mt-4 rounded-lg bg-background px-4 py-3 text-left text-text">
          <p><span className="text-gray-500">Email</span> {ADMIN_EMAIL}</p>
          <p className="mt-1"><span className="text-gray-500">Password</span> {ADMIN_PASSWORD}</p>
        </div>
        <Link href="/auth/login?callbackUrl=/admin" className="btn-primary mt-5 inline-flex">
          Log in
        </Link>
      </Gate>
    );
  }

  if (session.user?.role !== 'admin') {
    return (
      <Gate title="Admin access required">
        <p>This account is a customer account. Log in as {ADMIN_EMAIL} to open the panel.</p>
        <Link href="/account" className="btn-outline mt-5 inline-flex">
          Back to account
        </Link>
      </Gate>
    );
  }

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>Admin - Fresh Harvest</title>
        <meta name="description" content="Manage products, categories, tax, payments, orders, and accounts." />
      </Head>
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="gradient-text text-3xl font-bold">Admin</h1>
          <p className="mt-1 text-sm text-gray-600">
            Products, aisles, tax, delivery, payments, checkouts, and accounts.
          </p>
        </div>

        {offline && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            The store API is unreachable, so catalog changes stay in this browser until it is back.
          </p>
        )}
        {!session.accessToken && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Sign out and log in again before saving. This session was started before admin access was turned on.
          </p>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
          <nav className="card flex gap-1 overflow-x-auto p-2 lg:sticky lg:top-24 lg:flex-col">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => openTab(id)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium ${
                  tab === id ? 'bg-primary text-white' : 'text-gray-700 hover:bg-background'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
          <section>
            {tab === 'overview' && <OverviewPanel onOpen={openTab} />}
            {tab === 'products' && <ProductsPanel />}
            {tab === 'categories' && <CategoriesPanel />}
            {tab === 'orders' && <OrdersPanel />}
            {tab === 'tax' && <TaxPanel />}
            {tab === 'payments' && <PaymentsPanel />}
            {tab === 'accounts' && <AccountsPanel />}
          </section>
        </div>
      </main>
    </div>
  );
}
