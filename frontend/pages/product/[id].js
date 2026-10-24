import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useCart } from '../../context/CartContext';
import { useStore } from '../../context/StoreContext';
import ProductImage from '../../components/ProductImage';
import ProductCard from '../../components/ProductCard';
import QuantityStepper from '../../components/QuantityStepper';

export default function ProductDetail() {
  const router = useRouter();
  const { id } = router.query;
  const { addToCart, cart } = useCart();
  const { ready, getVisibleProduct, getRelatedProducts, categories } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const product = router.isReady && ready ? getVisibleProduct(id) : null;
  const inCart = product ? cart.find((item) => item.id === product.id) : null;
  const related = product ? getRelatedProducts(product) : [];
  const categoryName = categories.find((item) => item.id === product?.category)?.name || product?.category;
  const onSale = product && product.originalPrice > product.price;

  const handleAddToCart = () => {
    if (!product || product.stock < 1) return;
    addToCart(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>{product ? `${product.name} - Fresh Harvest` : 'Product - Fresh Harvest'}</title>
        {product && <meta name="description" content={product.description} />}
      </Head>

      <main className="container mx-auto px-4 py-8">
        {!router.isReady || !ready ? (
          <div className="flex justify-center py-24">
            <div className="spinner" />
          </div>
        ) : !product ? (
          <div className="card mx-auto max-w-lg px-6 py-14 text-center">
            <p className="text-4xl" aria-hidden="true">🔍</p>
            <h1 className="mt-4 text-2xl">Product not found</h1>
            <p className="mt-2 text-sm text-gray-600">
              That item is not in the market right now.
            </p>
            <Link href="/shop" className="btn-primary mt-6 inline-flex">
              Back to shop
            </Link>
          </div>
        ) : (
          <>
            <nav className="mb-6 text-sm text-gray-500">
              <Link href="/shop" className="hover:text-primary">Shop</Link>
              <span className="mx-2">/</span>
              <Link href={`/shop?category=${product.category}`} className="hover:text-primary">
                {categoryName}
              </Link>
              <span className="mx-2">/</span>
              <span className="text-text">{product.name}</span>
            </nav>

            <div className="grid items-start gap-8 md:grid-cols-2">
              <div className="card overflow-hidden bg-[#f4f7f2]">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <ProductImage product={product} priority />
                  {product.discount > 0 && (
                    <span className="badge badge-accent absolute right-4 top-4 text-sm">
                      Save {product.discount}%
                    </span>
                  )}
                </div>
              </div>

              <div className="card p-6 md:p-8">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  {categoryName}
                </p>
                <h1 className="mt-2 text-3xl md:text-4xl">{product.name}</h1>
                <p className="mt-4 text-gray-600">{product.description}</p>

                <div className="mt-6 flex flex-wrap items-end gap-3">
                  <span className="text-3xl font-bold text-primary">${product.price.toFixed(2)}</span>
                  {onSale && (
                    <span className="pb-1 text-lg text-gray-400 line-through">
                      ${product.originalPrice.toFixed(2)}
                    </span>
                  )}
                  <span className="pb-1 text-sm text-gray-500">per {product.unit}</span>
                </div>
                {onSale && (
                  <p className="mt-2 text-sm font-medium text-accent">
                    You save ${(product.originalPrice - product.price).toFixed(2)}
                  </p>
                )}

                <dl className="mt-6 grid grid-cols-3 gap-3 text-sm">
                  <div className="rounded-lg bg-background px-3 py-3">
                    <dt className="text-gray-500">Sold as</dt>
                    <dd className="mt-1 font-semibold capitalize">{product.unit}</dd>
                  </div>
                  <div className="rounded-lg bg-background px-3 py-3">
                    <dt className="text-gray-500">Origin</dt>
                    <dd className="mt-1 font-semibold">{product.origin}</dd>
                  </div>
                  <div className="rounded-lg bg-background px-3 py-3">
                    <dt className="text-gray-500">In stock</dt>
                    <dd className="mt-1 font-semibold">{product.stock}</dd>
                  </div>
                </dl>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <QuantityStepper value={quantity} onChange={setQuantity} max={Math.max(product.stock, 1)} />
                  <button type="button" onClick={handleAddToCart} className="btn-primary" disabled={product.stock < 1}>
                    {product.stock < 1 ? 'Sold out' : added ? 'Added to cart' : 'Add to Cart'}
                  </button>
                  <Link href="/cart" className="text-sm font-semibold text-primary hover:text-secondary">
                    View cart
                  </Link>
                </div>

                {inCart && (
                  <p className="mt-4 text-sm text-gray-600">
                    {inCart.quantity} already in your cart
                  </p>
                )}
              </div>
            </div>

            {related.length > 0 && (
              <section className="mt-14">
                <h2 className="gradient-text mb-6 text-2xl">More {categoryName}</h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {related.map((item) => (
                    <ProductCard key={item.id} product={item} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
