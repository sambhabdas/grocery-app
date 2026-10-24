import { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

export default function Shop() {
  const router = useRouter();
  const { ready, visibleProducts, categories } = useStore();
  const category = typeof router.query.category === 'string' ? router.query.category.toLowerCase() : '';
  const [query, setQuery] = useState('');
  const openCategories = categories.filter((item) => item.active);
  const selected = categories.find((item) => item.id === category);

  const filters = [
    { label: 'All', href: '/shop', value: '' },
    ...openCategories.map((item) => ({
      label: item.name,
      href: `/shop?category=${item.id}`,
      value: item.id,
    })),
  ];

  const filteredProducts = useMemo(() => {
    const term = query.trim().toLowerCase();
    return visibleProducts.filter((product) => {
      const matchesCategory = !category || product.category === category;
      const matchesQuery =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [category, query, visibleProducts]);

  const title = selected?.name || 'All Products';

  return (
    <div className="min-h-screen bg-background pt-16">
      <Head>
        <title>{`${title} - Fresh Harvest`}</title>
        <meta name="description" content="Shop fresh fruits and vegetables at Fresh Harvest" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        {!ready ? (
          <div className="flex justify-center py-24">
            <div className="spinner" />
          </div>
        ) : (
        <>
        <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="gradient-text mb-2 text-3xl font-bold md:text-4xl">{title}</h1>
            <p className="text-sm text-gray-600">
              {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}
            </p>
          </div>
          <label className="w-full lg:max-w-xs">
            <span className="sr-only">Search products</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search bananas, spinach..."
              className="input-field"
            />
          </label>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {filters.map((filter) => {
            const active = category === filter.value;
            return (
              <Link
                key={filter.label}
                href={filter.href}
                className={`rounded-full border-2 px-4 py-2 text-sm font-medium transition ${
                  active
                    ? 'border-primary bg-primary text-white'
                    : 'border-primary/25 bg-white text-primary hover:border-primary hover:bg-primary/5'
                }`}
              >
                {filter.label}
              </Link>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="card mx-auto max-w-lg px-6 py-14 text-center">
            <p className="text-4xl" aria-hidden="true">🥬</p>
            <h2 className="mt-4 text-xl">No products found</h2>
            <p className="mt-2 text-sm text-gray-600">
              {category && !openCategories.some((item) => item.id === category)
                ? 'That aisle is not open yet.'
                : 'Try a different search or category.'}
            </p>
            <Link href="/shop" className="btn-primary mt-6 inline-flex">
              Browse all products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
        </>
        )}
      </main>
    </div>
  );
}
