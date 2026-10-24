import { useMemo, useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { money, seedCatalog } from '../../lib/catalog';
import { apiError } from '../../lib/storeApi';

const emptyDraft = (category) => ({
  id: null,
  name: '',
  price: '',
  originalPrice: '',
  category: category || '',
  unit: 'each',
  origin: '',
  stock: 10,
  description: '',
  image: '',
  active: true,
  featured: false,
});

export default function ProductsPanel() {
  const { products, categories, saveCatalogPatch } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const listed = useMemo(() => {
    const term = query.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory = !category || product.category === category;
      const matchesQuery = !term || product.name.toLowerCase().includes(term);
      return matchesCategory && matchesQuery;
    });
  }, [products, query, category]);

  const categoryName = (id) => categories.find((item) => item.id === id)?.name || id;

  const persist = async (nextProducts, success) => {
    setSaving(true);
    setError('');
    try {
      await saveCatalogPatch({ products: nextProducts });
      if (success) success();
    } catch (err) {
      setError(apiError(err, 'Could not save products'));
    } finally {
      setSaving(false);
    }
  };

  const saveDraft = (event) => {
    event.preventDefault();
    const name = draft.name.trim();
    const price = Number(draft.price);
    const originalPrice = draft.originalPrice === '' ? price : Number(draft.originalPrice);
    if (!name) return setError('Enter a product name');
    if (!draft.category) return setError('Choose a category');
    if (!Number.isFinite(price) || price < 0) return setError('Enter a valid price');
    if (!Number.isFinite(originalPrice) || originalPrice < price) {
      return setError('Compare-at price must be at least the selling price');
    }
    const stock = Math.round(Number(draft.stock));
    if (!Number.isFinite(stock) || stock < 0) return setError('Enter a valid stock count');

    const id = draft.id || Math.max(0, ...products.map((product) => product.id)) + 1;
    const existing = products.find((product) => product.id === draft.id);
    const pricesChanged = !existing
      || Number(existing.price) !== price
      || Number(existing.originalPrice) !== originalPrice;
    const discount = pricesChanged
      ? (originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0)
      : Math.max(0, Math.round(Number(draft.discount) || 0));
    const nextProduct = {
      ...draft,
      id,
      name,
      price,
      originalPrice,
      discount,
      stock,
      unit: draft.unit.trim() || 'each',
      origin: draft.origin.trim(),
      description: draft.description.trim(),
      image: draft.image.trim(),
    };
    const next = draft.id
      ? products.map((product) => (product.id === draft.id ? nextProduct : product))
      : [nextProduct, ...products];
    persist(next, () => setDraft(null));
  };

  const restore = () => {
    if (!window.confirm('Replace products and categories with the original harvest? Orders, tax, and payments stay as they are.')) {
      return;
    }
    const seed = seedCatalog();
    setSaving(true);
    setError('');
    saveCatalogPatch({ products: seed.products, categories: seed.categories })
      .catch((err) => setError(apiError(err, 'Could not restore the catalog')))
      .finally(() => setSaving(false));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-gray-600">{products.length} products in the catalog.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={restore} className="btn-outline px-4 py-2 text-sm" disabled={saving}>
            Restore original
          </button>
          <button
            type="button"
            onClick={() => {
              setError('');
              setDraft(emptyDraft(categories.find((item) => item.active)?.id || categories[0]?.id));
            }}
            className="btn-primary px-4 py-2 text-sm"
          >
            Add product
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {draft && (
        <form onSubmit={saveDraft} className="card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg">{draft.id ? 'Edit product' : 'New product'}</h2>
            <button type="button" onClick={() => setDraft(null)} className="text-sm text-gray-500">
              Close
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="md:col-span-2">
              <span className="form-label">Name</span>
              <input className="input-field" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
            </label>
            <label>
              <span className="form-label">Price</span>
              <input className="input-field" type="number" min="0" step="0.01" value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} required />
            </label>
            <label>
              <span className="form-label">Compare-at price</span>
              <input className="input-field" type="number" min="0" step="0.01" value={draft.originalPrice} onChange={(event) => setDraft({ ...draft, originalPrice: event.target.value })} />
            </label>
            <label>
              <span className="form-label">Category</span>
              <select className="input-field" value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="form-label">Stock</span>
              <input className="input-field" type="number" min="0" step="1" value={draft.stock} onChange={(event) => setDraft({ ...draft, stock: event.target.value })} required />
            </label>
            <label>
              <span className="form-label">Unit</span>
              <input className="input-field" value={draft.unit} onChange={(event) => setDraft({ ...draft, unit: event.target.value })} />
            </label>
            <label>
              <span className="form-label">Origin</span>
              <input className="input-field" value={draft.origin} onChange={(event) => setDraft({ ...draft, origin: event.target.value })} />
            </label>
            <label className="md:col-span-2">
              <span className="form-label">Image URL</span>
              <input className="input-field" value={draft.image} onChange={(event) => setDraft({ ...draft, image: event.target.value })} placeholder="https://" />
            </label>
            <label className="md:col-span-2">
              <span className="form-label">Description</span>
              <textarea className="input-field min-h-[88px]" value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
            </label>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
              Visible in the shop
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={draft.featured} onChange={(event) => setDraft({ ...draft, featured: event.target.checked })} />
              Weekly deal
            </label>
          </div>
          <button type="submit" className="btn-primary px-4 py-2 text-sm" disabled={saving}>
            {saving ? 'Saving…' : 'Save product'}
          </button>
        </form>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search products"
          className="input-field sm:max-w-xs"
        />
        <select className="input-field sm:max-w-[200px]" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>{item.name}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        {listed.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-gray-600">No products match.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {listed.map((product) => (
              <li key={product.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{product.name}</p>
                  <p className="mt-0.5 text-sm text-gray-500">
                    {categoryName(product.category)} · {money(product.price)}
                    {product.originalPrice > product.price ? ` · ${product.discount}% off` : ''}
                    {product.featured ? ' · Deal' : ''}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    product.stock === 0 ? 'bg-red-50 text-red-700' : product.active === false ? 'bg-gray-100 text-gray-600' : 'bg-primary/10 text-primary'
                  }`}>
                    {product.stock === 0 ? 'Sold out' : product.active === false ? 'Hidden' : `${product.stock} in stock`}
                  </span>
                  <button
                    type="button"
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm"
                    onClick={() => {
                      setError('');
                      setDraft({ ...product, originalPrice: product.originalPrice ?? product.price });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600"
                    onClick={() => {
                      if (!window.confirm(`Delete ${product.name}?`)) return;
                      persist(products.filter((item) => item.id !== product.id));
                    }}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
