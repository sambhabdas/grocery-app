import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useCart } from '../context/CartContext';

const FREE_DELIVERY_AT = 35;
const DELIVERY_FEE = 4.99;

export default function Checkout() {
  const { cart, ready, clearCart, getCartTotal } = useCart();
  const [receipt, setReceipt] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  });

  const subtotal = getCartTotal();
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_AT ? 0 : DELIVERY_FEE;
  const tax = subtotal * 0.08;
  const total = subtotal + delivery + tax;

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (cart.length === 0) return;
    setReceipt({
      number: `FH-${Date.now().toString().slice(-6)}`,
      items: cart.map((item) => ({ ...item })),
      total,
    });
    clearCart();
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>Checkout - Fresh Harvest</title>
        <meta name="description" content="Complete your order at Fresh Harvest." />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {!ready ? (
          <div className="flex justify-center py-24">
            <div className="spinner" />
          </div>
        ) : receipt ? (
          <div className="card mx-auto max-w-lg px-6 py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-background text-3xl">
              ✓
            </div>
            <h1 className="mt-5 text-2xl">Order placed</h1>
            <p className="mt-2 text-sm text-gray-600">
              Thanks {formData.name.split(' ')[0] || 'for your order'}. Your order number is{' '}
              <span className="font-semibold text-text">{receipt.number}</span>.
            </p>
            <p className="mt-4 text-lg font-bold text-primary">${receipt.total.toFixed(2)}</p>
            <ul className="mt-4 space-y-1 text-sm text-gray-600">
              {receipt.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name}
                </li>
              ))}
            </ul>
            <Link href="/shop" className="btn-primary mt-6 inline-flex">
              Keep shopping
            </Link>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex min-h-[70vh] items-center justify-center">
            <div className="card w-full max-w-md px-6 py-14 text-center">
              <h1 className="text-2xl">Nothing to check out</h1>
              <p className="mt-2 text-sm text-gray-600">Your cart is empty.</p>
              <Link href="/shop" className="btn-primary mt-6 inline-flex">
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="gradient-text mb-6 text-3xl font-bold">Checkout</h1>
            <div className="grid items-start gap-6 lg:grid-cols-3">
              <form onSubmit={handleSubmit} className="card p-6 lg:col-span-2">
                <h2 className="text-xl">Delivery</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {[
                    ['name', 'Name', 'text'],
                    ['email', 'Email', 'email'],
                    ['address', 'Address', 'text'],
                    ['city', 'City', 'text'],
                    ['zipCode', 'Zip code', 'text'],
                  ].map(([name, label, type]) => (
                    <div key={name} className={name === 'address' ? 'md:col-span-2' : ''}>
                      <label className="form-label" htmlFor={name}>{label}</label>
                      <input
                        type={type}
                        id={name}
                        name={name}
                        value={formData[name]}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>
                  ))}
                </div>

                <h2 className="mt-8 text-xl">Payment</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className="form-label" htmlFor="cardNumber">Card number</label>
                    <input
                      type="text"
                      id="cardNumber"
                      name="cardNumber"
                      inputMode="numeric"
                      autoComplete="off"
                      value={formData.cardNumber}
                      onChange={handleChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="expiryDate">Expiry</label>
                    <input
                      type="text"
                      id="expiryDate"
                      name="expiryDate"
                      placeholder="MM/YY"
                      value={formData.expiryDate}
                      onChange={handleChange}
                      className="input-field"
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label" htmlFor="cvv">CVV</label>
                    <input
                      type="text"
                      id="cvv"
                      name="cvv"
                      inputMode="numeric"
                      autoComplete="off"
                      value={formData.cvv}
                      onChange={handleChange}
                      className="input-field"
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary mt-8 w-full">
                  Place order · ${total.toFixed(2)}
                </button>
              </form>

              <aside className="card h-fit p-5">
                <h2 className="text-xl">Your order</h2>
                <ul className="mt-4 space-y-3">
                  {cart.map((item) => (
                    <li key={item.id} className="flex justify-between gap-3 text-sm">
                      <span className="text-gray-700">
                        {item.quantity} × {item.name}
                      </span>
                      <span className="shrink-0 font-medium">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd>${subtotal.toFixed(2)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Delivery</dt>
                    <dd>{delivery === 0 ? 'Free' : `$${delivery.toFixed(2)}`}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Tax</dt>
                    <dd>${tax.toFixed(2)}</dd>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <dt>Total</dt>
                    <dd>${total.toFixed(2)}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
