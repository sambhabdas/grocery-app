import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function Account() {
  const router = useRouter();
  const [orders, setOrders] = useState([
    { id: 1, date: '2023-01-01', total: 29.99, status: 'delivered' },
    { id: 2, date: '2023-01-15', total: 49.99, status: 'processing' },
  ]);

  const [savedItems, setSavedItems] = useState([
    { id: 1, name: 'Product 1', price: 9.99 },
    { id: 2, name: 'Product 2', price: 19.99 },
  ]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Account - FreshHarvest Market</title>
        <meta name="description" content="Manage your account at FreshHarvest Market." />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Account Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Order History */}
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="text-xl font-bold mb-4">Order History</h2>
            {orders.length === 0 ? (
              <p className="text-gray-600">No orders found.</p>
            ) : (
              <div>
                {orders.map((order) => (
                  <div key={order.id} className="border-b py-4">
                    <p className="font-bold">Order #{order.id}</p>
                    <p className="text-gray-600">Date: {order.date}</p>
                    <p className="text-gray-600">Total: ${order.total}</p>
                    <p className="text-gray-600">Status: {order.status}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Items */}
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="text-xl font-bold mb-4">Saved Items</h2>
            {savedItems.length === 0 ? (
              <p className="text-gray-600">No saved items found.</p>
            ) : (
              <div>
                {savedItems.map((item) => (
                  <div key={item.id} className="border-b py-4">
                    <p className="font-bold">{item.name}</p>
                    <p className="text-gray-600">${item.price}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
} 