import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatRate, money, quoteOrder } from '../lib/catalog';
import { apiError } from '../lib/storeApi';

export default function Checkout() {
  const { cart, ready, clearCart, getCartTotal } = useCart();
  const { ready: storeReady, settings, placeOrder } = useStore();
  const [receipt, setReceipt] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [upiId, setUpiId] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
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
  const priced = quoteOrder(subtotal, settings);
  const methods = Object.entries(settings?.payments || {}).filter(([, method]) => method.enabled);

  useEffect(() => {
    const enabled = Object.entries(settings?.payments || {}).filter(([, method]) => method.enabled);
    if (!enabled.some(([id]) => id === paymentMethod) && enabled[0]) {
      setPaymentMethod(enabled[0][0]);
    }
  }, [settings, paymentMethod]);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (cart.length === 0 || submitting) return;
    const digits = formData.cardNumber.replace(/\D/g, '');
    if (paymentMethod === 'card' && (digits.length < 12 || digits.length > 19)) {
      setFormError('Enter a valid card number');
      return;
    }
    if (paymentMethod === 'upi' && !upiId.trim()) {
      setFormError('Enter a UPI ID');
      return;
    }
    setFormError('');
    setSubmitting(true);
    try {
      const order = await placeOrder({
        customer: {
          name: formData.name,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          zipCode: formData.zipCode,
        },
        paymentMethod,
        last4: paymentMethod === 'card' ? digits.slice(-4) : '',
        upiId: paymentMethod === 'upi' ? upiId.trim() : '',
        items: cart.map((item) => ({ id: item.id, quantity: item.quantity, name: item.name })),
      });
      setReceipt(order);
      clearCart();
    } catch (error) {
      setFormError(apiError(error, 'Could not place the order'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>Checkout - Fresh Harvest</title>
        <meta name="description" content="Complete your order at Fresh Harvest." />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {!ready || !storeReady ? (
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
              <span className="font-semibold text-text">{receipt.id}</span>.
            </p>
            <p className="mt-4 text-lg font-bold text-primary">{money(receipt.total)}</p>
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
                {methods.length > 1 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {methods.map(([id, method]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium ${
                          paymentMethod === id
                            ? 'border-primary bg-primary text-white'
                            : 'border-gray-200 bg-white text-gray-700'
                        }`}
                      >
                        {method.label}
                      </button>
                    ))}
                  </div>
                )}
                {paymentMethod === 'card' && (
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
                )}
                {paymentMethod === 'upi' && (
                  <div className="mt-4">
                    <label className="form-label" htmlFor="upiId">UPI ID</label>
                    <input
                      type="text"
                      id="upiId"
                      value={upiId}
                      onChange={(event) => setUpiId(event.target.value)}
                      className="input-field"
                      placeholder="name@bank"
                      required
                    />
                  </div>
                )}
                {paymentMethod === 'cash' && (
                  <p className="mt-4 text-sm text-gray-600">Pay the driver when the order arrives.</p>
                )}

                {formError && (
                  <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
                    {formError}
                  </p>
                )}

                <button type="submit" className="btn-primary mt-8 w-full" disabled={submitting}>
                  {submitting ? 'Placing order…' : `Place order · ${money(priced.total)}`}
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
                        {money(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd>{money(priced.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Delivery</dt>
                    <dd>{priced.delivery === 0 ? 'Free' : money(priced.delivery)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-600">Tax ({formatRate(priced.taxRate)}%)</dt>
                    <dd>{money(priced.tax)}</dd>
                  </div>
                  <div className="flex justify-between pt-2 text-base font-bold">
                    <dt>Total</dt>
                    <dd>{money(priced.total)}</dd>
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
