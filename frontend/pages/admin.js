import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';

export default function Admin() {
  const router = useRouter();
  const [products, setProducts] = useState([
    { id: 1, name: 'Product 1', price: 9.99, stock: 10 },
    { id: 2, name: 'Product 2', price: 19.99, stock: 5 },
  ]);

  const [orders, setOrders] = useState([
    { id: 1, date: '2023-01-01', total: 29.99, status: 'delivered' },
    { id: 2, date: '2023-01-15', total: 49.99, status: 'processing' },
  ]);

  const handleUpdateStatus = (orderId, newStatus) => {
    setOrders(
      orders.map((order) => (order.id === orderId ? { ...order, status: newStatus } : order))
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Admin Panel - FreshHarvest Market</title>
        <meta name="description" content="Manage your store at FreshHarvest Market." />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Admin Panel</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Product Management */}
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="text-xl font-bold mb-4">Product Management</h2>
            {products.length === 0 ? (
              <p className="text-gray-600">No products found.</p>
            ) : (
              <div>
                {products.map((product) => (
                  <div key={product.id} className="border-b py-4">
                    <p className="font-bold">{product.name}</p>
                    <p className="text-gray-600">Price: ${product.price}</p>
                    <p className="text-gray-600">Stock: {product.stock}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Order Management */}
          <div className="bg-white p-6 rounded shadow-md">
            <h2 className="text-xl font-bold mb-4">Order Management</h2>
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
                    <select
                      value={order.status}
                      onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                      className="mt-2 p-2 border rounded"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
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