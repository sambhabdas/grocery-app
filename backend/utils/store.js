const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'data', 'store.json');

const CATEGORY_COLORS = [
  'bg-red-50',
  'bg-green-50',
  'bg-blue-50',
  'bg-red-100',
  'bg-purple-50',
  'bg-yellow-50',
  'bg-orange-50',
  'bg-emerald-50',
];

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function defaultSettings() {
  return {
    taxRate: 8,
    deliveryFee: 4.99,
    freeDeliveryAt: 35,
    payments: {
      card: { label: 'Card', enabled: true },
      cash: { label: 'Cash on delivery', enabled: true },
      upi: { label: 'UPI', enabled: false },
    },
  };
}

function readStore() {
  if (!fs.existsSync(dataFile)) return null;
  const raw = fs.readFileSync(dataFile, 'utf8').trim();
  if (!raw) return null;
  return JSON.parse(raw);
}

function writeStore(store) {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(store, null, 2));
}

function sanitizeProduct(product, fallbackId) {
  const name = String(product?.name || '').trim();
  const price = roundMoney(product?.price);
  if (!name || !Number.isFinite(price) || price < 0) return null;
  const originalPrice = roundMoney(Math.max(Number(product.originalPrice) || price, price));
  const id = Number(product.id);
  return {
    id: Number.isFinite(id) && id > 0 ? id : fallbackId,
    name,
    price,
    originalPrice,
    discount: Number.isFinite(Number(product.discount))
      ? Math.max(0, Math.round(Number(product.discount)))
      : (originalPrice > price ? Math.round((1 - price / originalPrice) * 100) : 0),
    image: String(product.image || '').trim(),
    category: slugify(product.category),
    unit: String(product.unit || 'each').trim() || 'each',
    origin: String(product.origin || '').trim(),
    stock: Math.max(0, Math.round(Number(product.stock) || 0)),
    description: String(product.description || '').trim(),
    active: product.active !== false,
    featured: Boolean(product.featured),
  };
}

function sanitizeProducts(list) {
  const used = new Set();
  const products = [];
  (Array.isArray(list) ? list : []).forEach((item, index) => {
    const product = sanitizeProduct(item, index + 1);
    if (!product) return;
    while (used.has(product.id)) product.id += 1;
    used.add(product.id);
    products.push(product);
  });
  return products;
}

function sanitizeCategory(category, index) {
  const name = String(category?.name || '').trim();
  const id = slugify(category?.id || name);
  if (!name || !id) return null;
  return {
    id,
    name,
    icon: String(category.icon || '🛒').trim().slice(0, 8) || '🛒',
    color: CATEGORY_COLORS.includes(category.color) ? category.color : 'bg-green-50',
    blurb: String(category.blurb || '').trim().slice(0, 80),
    active: category.active !== false,
    sort: index,
  };
}

function sanitizeCategories(list) {
  const used = new Set();
  const categories = [];
  (Array.isArray(list) ? list : []).forEach((item, index) => {
    const category = sanitizeCategory(item, index);
    if (!category || used.has(category.id)) return;
    used.add(category.id);
    categories.push(category);
  });
  return categories;
}

function sanitizeSettings(input = {}) {
  const defaults = defaultSettings();
  const taxRate = Number(input.taxRate);
  const deliveryFee = Number(input.deliveryFee);
  const freeDeliveryAt = Number(input.freeDeliveryAt);
  const payments = {};
  Object.entries(defaults.payments).forEach(([id, method]) => {
    payments[id] = {
      label: method.label,
      enabled: Boolean(input.payments?.[id]?.enabled),
    };
  });
  if (!Object.values(payments).some((method) => method.enabled)) {
    payments.card.enabled = true;
  }
  return {
    taxRate: Number.isFinite(taxRate) ? Math.min(50, Math.max(0, roundMoney(taxRate))) : defaults.taxRate,
    deliveryFee: Number.isFinite(deliveryFee) ? Math.max(0, roundMoney(deliveryFee)) : defaults.deliveryFee,
    freeDeliveryAt: Number.isFinite(freeDeliveryAt) ? Math.max(0, roundMoney(freeDeliveryAt)) : defaults.freeDeliveryAt,
    payments,
  };
}

function publicCatalog(store) {
  return {
    initialized: true,
    products: store.products || [],
    categories: store.categories || [],
    settings: store.settings || defaultSettings(),
  };
}

function getCatalog() {
  const store = readStore();
  if (!store?.initialized) {
    return {
      initialized: false,
      products: [],
      categories: [],
      settings: defaultSettings(),
    };
  }
  return publicCatalog(store);
}

function initCatalog(body = {}) {
  const existing = readStore();
  if (existing?.initialized) return publicCatalog(existing);

  const store = {
    initialized: true,
    products: sanitizeProducts(body.products),
    categories: sanitizeCategories(body.categories),
    settings: sanitizeSettings(body.settings),
    orders: [],
  };
  if (!store.products.length) throw httpError(400, 'Add at least one product before opening the shop');
  if (!store.categories.length) throw httpError(400, 'Add at least one category before opening the shop');
  writeStore(store);
  return publicCatalog(store);
}

function updateCatalog(body = {}) {
  const existing = readStore();
  const store = existing?.initialized
    ? existing
    : { initialized: true, products: [], categories: [], settings: defaultSettings(), orders: [] };

  if (body.products) store.products = sanitizeProducts(body.products);
  if (body.categories) store.categories = sanitizeCategories(body.categories);
  if (body.settings) store.settings = sanitizeSettings(body.settings);
  store.initialized = true;
  if (!Array.isArray(store.orders)) store.orders = [];
  writeStore(store);
  return publicCatalog(store);
}

function quote(subtotal, settings) {
  const delivery = subtotal <= 0 || subtotal >= settings.freeDeliveryAt ? 0 : settings.deliveryFee;
  const tax = roundMoney(subtotal * (settings.taxRate / 100));
  return {
    subtotal: roundMoney(subtotal),
    delivery: roundMoney(delivery),
    tax,
    taxRate: settings.taxRate,
    total: roundMoney(subtotal + delivery + tax),
  };
}

function requireText(value, label) {
  const text = String(value || '').trim();
  if (!text) throw httpError(400, `${label} is required`);
  return text;
}

function categoryIsOpen(store, categoryId) {
  const category = (store.categories || []).find((item) => item.id === categoryId);
  return !category || category.active !== false;
}

function createOrder(input = {}) {
  const store = readStore();
  if (!store?.initialized) throw httpError(400, 'The shop is not ready for checkout yet');

  const lines = Array.isArray(input.items) ? input.items : [];
  const items = [];
  const reserved = {};
  lines.forEach((line) => {
    const product = store.products.find((item) => item.id === Number(line.id));
    const quantity = Math.round(Number(line.quantity));
    if (!product || product.active === false || !categoryIsOpen(store, product.category)) {
      throw httpError(400, `${line.name || product?.name || 'An item'} is not available`);
    }
    const already = reserved[product.id] || 0;
    if (!Number.isFinite(quantity) || quantity < 1 || product.stock < already + quantity) {
      throw httpError(400, `${product.name} does not have enough stock`);
    }
    reserved[product.id] = already + quantity;
    items.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
      unit: product.unit,
      category: product.category,
    });
  });
  if (!items.length) throw httpError(400, 'Your cart is empty');

  const method = String(input.paymentMethod || '');
  const paymentMethod = store.settings.payments?.[method];
  if (!paymentMethod?.enabled) throw httpError(400, 'That payment method is not available');

  const customer = {
    name: requireText(input.customer?.name, 'Name'),
    email: requireText(input.customer?.email, 'Email').toLowerCase(),
    address: requireText(input.customer?.address, 'Address'),
    city: requireText(input.customer?.city, 'City'),
    zipCode: requireText(input.customer?.zipCode, 'Zip code'),
  };
  if (!customer.email.includes('@')) throw httpError(400, 'Enter a valid email');

  const last4 = String(input.last4 || '').replace(/\D/g, '').slice(-4);
  if (method === 'card' && last4.length !== 4) throw httpError(400, 'Enter a valid card number');
  const upiId = method === 'upi' ? requireText(input.upiId, 'UPI ID') : '';

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totals = quote(subtotal, store.settings);

  Object.entries(reserved).forEach(([id, quantity]) => {
    const product = store.products.find((entry) => entry.id === Number(id));
    product.stock -= quantity;
  });

  const order = {
    id: `FH-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    status: 'pending',
    customer,
    payment: { method, last4, upiId },
    items,
    ...totals,
  };
  store.orders.unshift(order);
  writeStore(store);
  return order;
}

function listOrders() {
  const store = readStore();
  return store?.orders || [];
}

function listOrdersByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  return listOrders()
    .filter((order) => order.customer?.email === normalized)
    .map((order) => ({
      ...order,
      payment: { method: order.payment?.method || 'card' },
    }));
}

function adjustStock(store, items, direction) {
  items.forEach((item) => {
    const product = store.products.find((entry) => entry.id === item.id);
    if (!product) return;
    product.stock = Math.max(0, product.stock + item.quantity * direction);
  });
}

function updateOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) throw httpError(400, 'Choose a valid order status');
  const store = readStore();
  if (!store?.initialized) throw httpError(404, 'Order not found');
  const order = store.orders.find((entry) => entry.id === id);
  if (!order) throw httpError(404, 'Order not found');
  if (order.status === status) return order;

  if (status === 'cancelled') {
    adjustStock(store, order.items, 1);
  } else if (order.status === 'cancelled') {
    order.items.forEach((item) => {
      const product = store.products.find((entry) => entry.id === item.id);
      if (!product || product.stock < item.quantity) {
        throw httpError(400, `Not enough stock to reopen ${item.name}`);
      }
    });
    adjustStock(store, order.items, -1);
  }

  order.status = status;
  writeStore(store);
  return order;
}

module.exports = {
  getCatalog,
  initCatalog,
  updateCatalog,
  createOrder,
  listOrders,
  listOrdersByEmail,
  updateOrderStatus,
};
