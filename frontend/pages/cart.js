import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatRate, money, quoteOrder } from '../lib/catalog';
import ProductImage from '../components/ProductImage';
import QuantityStepper from '../components/QuantityStepper';

export default function Cart() {
  const router = useRouter();
  const { cart, ready, updateQuantity, removeFromCart, clearCart, getCartTotal, getCartCount } = useCart();
  const { ready: storeReady, settings } = useStore();
  const subtotal = getCartTotal();
  const priced = quoteOrder(subtotal, settings);
  const count = getCartCount();
  const amountToFreeDelivery = Math.max(0, priced.freeDeliveryAt - subtotal);

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>Cart - Fresh Harvest</title>
        <meta name="description" content="Your shopping cart at Fresh Harvest." />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {!ready || !storeReady ? (
          <div className="flex justify-center py-24">
            <div className="spinner" />
          </div>
        ) : cart.length === 0 ? (
          <div className="flex min-h-[70vh] items-center justify-center">
            <div className="card w-full max-w-md px-6 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-background text-3xl">
                🛒
              </div>
              <h1 className="mt-5 text-2xl">Your cart is empty</h1>
              <p className="mt-2 text-sm text-gray-600">
                Add fruit or vegetables from the shop and they will show up here.
              </p>
              <button type="button" onClick={() => router.push('/shop')} className="btn-primary mt-6">
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="gradient-text text-3xl font-bold">Shopping Cart</h1>
                <p className="mt-1 text-sm text-gray-600">
                  {count} {count === 1 ? 'item' : 'items'}
                </p>
              </div>
              <button
                type="button"
                onClick={clearCart}
                className="text-sm font-medium text-gray-500 hover:text-red-600"
              >
                Clear cart
              </button>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                {cart.map((item) => (
                  <article key={item.id} className="card flex gap-4 p-4">
                    <Link
                      href={`/product/${item.id}`}
                      className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[#f4f7f2] sm:h-28 sm:w-28"
                    >
                      <ProductImage product={item} />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link href={`/product/${item.id}`} className="font-semibold hover:text-primary">
                            {item.name}
                          </Link>
                          <p className="mt-0.5 text-xs uppercase tracking-wide text-gray-500">
                            {item.category}
                            {item.unit ? ` · per ${item.unit}` : ''}
                          </p>
                        </div>
                          <p className="shrink-0 font-semibold text-primary">
                          {money(item.price * item.quantity)}
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-gray-500">{money(item.price)} each</p>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                        <QuantityStepper
                          value={item.quantity}
                          onChange={(next) => updateQuantity(item.id, next)}
                        />
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-sm font-medium text-red-600 hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="card h-fit p-5 lg:sticky lg:top-24">
                <h2 className="text-xl">Order Summary</h2>
                {amountToFreeDelivery > 0 ? (
                  <p className="mt-3 rounded-lg bg-background px-3 py-2 text-sm text-text">
                    Add {money(amountToFreeDelivery)} more for free delivery.
                  </p>
                ) : (
                  <p className="mt-3 rounded-lg bg-background px-3 py-2 text-sm text-text">
                    You have free delivery.
                  </p>
                )}
                <dl className="mt-4 space-y-2 text-sm">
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
                  <div className="flex justify-between border-t border-gray-100 pt-3 text-base font-bold">
                    <dt>Total</dt>
                    <dd>{money(priced.total)}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => router.push('/checkout')}
                  className="btn-primary mt-5 w-full"
                >
                  Proceed to Checkout
                </button>
                <Link
                  href="/shop"
                  className="mt-3 block text-center text-sm font-medium text-primary hover:text-secondary"
                >
                  Continue shopping
                </Link>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
