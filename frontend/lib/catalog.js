import { products as seedProducts } from '../data/products';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
export const ADMIN_EMAIL = 'admin@freshharvest.com';
export const ADMIN_PASSWORD = 'admin123';

const CATALOG_CACHE = 'freshharvest-catalog';
const LOCAL_ORDERS = 'freshharvest-local-orders';
const FEATURED_IDS = new Set([1, 2, 7, 3, 8, 4]);

export const CATEGORY_COLORS = [
  'bg-red-50',
  'bg-green-50',
  'bg-blue-50',
  'bg-red-100',
  'bg-purple-50',
  'bg-yellow-50',
  'bg-orange-50',
  'bg-emerald-50',
];

export const DEFAULT_CATEGORIES = [
  { id: 'fruits', name: 'Fruits', icon: '🍎', color: 'bg-red-50', blurb: 'Snacks, juice, and dessert', active: true },
  { id: 'vegetables', name: 'Vegetables', icon: '🥬', color: 'bg-green-50', blurb: 'Salads, roasting, and sides', active: true },
  { id: 'dairy', name: 'Dairy', icon: '🥛', color: 'bg-blue-50', blurb: 'Milk, cheese, and yogurt', active: false },
  { id: 'meat', name: 'Meat', icon: '🥩', color: 'bg-red-100', blurb: 'Cuts for the week ahead', active: false },
  { id: 'beverages', name: 'Beverages', icon: '🥤', color: 'bg-purple-50', blurb: 'Juice, tea, and cold drinks', active: false },
  { id: 'snacks', name: 'Snacks', icon: '🍿', color: 'bg-yellow-50', blurb: 'Quick bites between meals', active: false },
];

export const DEFAULT_SETTINGS = {
  taxRate: 8,
  deliveryFee: 4.99,
  freeDeliveryAt: 35,
  payments: {
    card: { label: 'Card', enabled: true },
    cash: { label: 'Cash on delivery', enabled: true },
    upi: { label: 'UPI', enabled: false },
  },
};

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export function seedCatalog() {
  return {
    products: seedProducts.map((product) => ({
      ...product,
      active: true,
      featured: FEATURED_IDS.has(product.id),
    })),
    categories: DEFAULT_CATEGORIES,
    settings: DEFAULT_SETTINGS,
  };
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function money(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function formatRate(rate) {
  const value = Number(rate) || 0;
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function quoteOrder(subtotal, settings = DEFAULT_SETTINGS) {
  const taxRate = Number(settings.taxRate) || 0;
  const freeDeliveryAt = Number(settings.freeDeliveryAt) || 0;
  const deliveryFee = Number(settings.deliveryFee) || 0;
  const delivery = subtotal <= 0 || subtotal >= freeDeliveryAt ? 0 : deliveryFee;
  const tax = roundMoney(subtotal * (taxRate / 100));
  return {
    subtotal: roundMoney(subtotal),
    delivery: roundMoney(delivery),
    tax,
    taxRate,
    freeDeliveryAt,
    total: roundMoney(subtotal + delivery + tax),
  };
}

export function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

export function formatWhen(value) {
  if (!value) return '';
  const date = new Date(String(value).includes('T') ? value : `${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export function visibleProducts(catalog) {
  const open = new Set((catalog?.categories || []).filter((category) => category.active).map((category) => category.id));
  return (catalog?.products || []).filter((product) => product.active !== false && open.has(product.category));
}

export function readCatalogCache() {
  if (typeof window === 'undefined') return null;
  try {
    const parsed = JSON.parse(localStorage.getItem(CATALOG_CACHE) || 'null');
    if (!parsed?.products?.length) return null;
    return parsed;
  } catch (error) {
    return null;
  }
}

export function writeCatalogCache(catalog) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CATALOG_CACHE, JSON.stringify(catalog));
}

export function readLocalOrders() {
  if (typeof window === 'undefined') return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_ORDERS) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

export function writeLocalOrders(orders) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LOCAL_ORDERS, JSON.stringify(orders));
}
