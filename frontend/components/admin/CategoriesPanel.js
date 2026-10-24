import { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { CATEGORY_COLORS, slugify } from '../../lib/catalog';
import { apiError } from '../../lib/storeApi';

const blank = {
  id: null,
  name: '',
  icon: '🛒',
  color: 'bg-green-50',
  blurb: '',
  active: true,
};

export default function CategoriesPanel() {
  const { categories, products, saveCatalogPatch } = useStore();
  const [draft, setDraft] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const persist = async (next) => {
    setSaving(true);
    setError('');
    try {
      await saveCatalogPatch({ categories: next });
      setDraft(null);
    } catch (err) {
      setError(apiError(err, 'Could not save categories'));
    } finally {
      setSaving(false);
    }
  };

  const save = (event) => {
    event.preventDefault();
    const name = draft.name.trim();
    if (!name) return setError('Enter a category name');
    let id = draft.id || slugify(name);
    if (!id) return setError('Use letters or numbers in the category name');
    if (!draft.id && categories.some((category) => category.id === id)) {
      id = `${id}-2`;
    }
    const nextCategory = {
      id,
      name,
      icon: draft.icon.trim() || '🛒',
      color: draft.color,
      blurb: draft.blurb.trim(),
      active: draft.active,
    };
    const next = draft.id
      ? categories.map((category) => (category.id === draft.id ? nextCategory : category))
      : [...categories, nextCategory];
    persist(next);
  };

  const remove = (category) => {
    const used = products.filter((product) => product.category === category.id).length;
    if (used > 0) {
      setError(`Move or delete the ${used} product${used === 1 ? '' : 's'} in ${category.name} first.`);
      return;
    }
    if (!window.confirm(`Delete ${category.name}?`)) return;
    persist(categories.filter((item) => item.id !== category.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-gray-600">Open aisles appear on the home page and in the shop.</p>
        <button type="button" className="btn-primary px-4 py-2 text-sm" onClick={() => { setError(''); setDraft({ ...blank }); }}>
          Add category
        </button>
      </div>
      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {draft && (
        <form onSubmit={save} className="card space-y-4 p-5">
          <h2 className="text-lg">{draft.id ? 'Edit category' : 'New category'}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <label>
              <span className="form-label">Name</span>
              <input className="input-field" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
            </label>
            <label>
              <span className="form-label">Icon</span>
              <input className="input-field" value={draft.icon} onChange={(event) => setDraft({ ...draft, icon: event.target.value })} />
            </label>
            <label className="md:col-span-2">
              <span className="form-label">Short description</span>
              <input className="input-field" value={draft.blurb} onChange={(event) => setDraft({ ...draft, blurb: event.target.value })} />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                aria-label={color}
                onClick={() => setDraft({ ...draft, color })}
                className={`h-8 w-8 rounded-full border-2 ${color} ${draft.color === color ? 'border-primary' : 'border-transparent'}`}
              />
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
            Open this aisle in the shop
          </label>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary px-4 py-2 text-sm" disabled={saving}>
              {saving ? 'Saving…' : 'Save category'}
            </button>
            <button type="button" className="btn-outline px-4 py-2 text-sm" onClick={() => setDraft(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <ul className="grid gap-3 sm:grid-cols-2">
        {categories.map((category) => {
          const count = products.filter((product) => product.category === category.id).length;
          return (
            <li key={category.id} className={`card p-4 ${category.color}`}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold">{category.icon} {category.name}</p>
                  <p className="mt-1 text-sm text-gray-600">{category.blurb || 'No description'}</p>
                  <p className="mt-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                    {count} products · {category.active ? 'Open' : 'Closed'}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button type="button" className="rounded-lg bg-white px-3 py-1.5 text-sm" onClick={() => { setError(''); setDraft(category); }}>
                    Edit
                  </button>
                  <button type="button" className="rounded-lg bg-white px-3 py-1.5 text-sm text-red-600" onClick={() => remove(category)}>
                    Delete
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
