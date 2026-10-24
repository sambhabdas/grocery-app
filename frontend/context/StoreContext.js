import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
  quoteOrder,
  readCatalogCache,
  readLocalOrders,
  seedCatalog,
  visibleProducts,
  writeCatalogCache,
  writeLocalOrders,
} from '../lib/catalog';
import { createOrder, loadCatalog, saveCatalog } from '../lib/storeApi';

const StoreContext = createContext(null);

const emptyCatalog = {
  initialized: false,
  products: [],
  categories: [],
  settings: seedCatalog().settings,
};

export function StoreProvider({ children }) {
  const { data: session } = useSession();
  const [catalog, setCatalog] = useState(emptyCatalog);
  const [ready, setReady] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      try {
        const next = await loadCatalog();
        if (cancelled) return;
        setCatalog(next);
        writeCatalogCache(next);
        setOffline(false);
      } catch (error) {
        if (cancelled) return;
        const cached = readCatalogCache();
        setCatalog(cached || { ...seedCatalog(), initialized: true });
        setOffline(true);
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const applyCatalog = (next) => {
    setCatalog(next);
    writeCatalogCache(next);
  };

  const saveCatalogPatch = async (partial) => {
    if (!session?.accessToken) {
      throw new Error('Sign out and log in again to save admin changes');
    }
    try {
      const next = await saveCatalog(partial, session.accessToken);
      applyCatalog(next);
      setOffline(false);
      return next;
    } catch (error) {
      if (error.response) throw error;
      const next = { ...catalog, ...partial, initialized: true };
      applyCatalog(next);
      setOffline(true);
      return next;
    }
  };

  const placeOrder = async (payload) => {
    if (!offline) {
      try {
        const order = await createOrder(payload);
        const next = await loadCatalog();
        applyCatalog(next);
        return order;
      } catch (error) {
        if (error.response) throw error;
      }
    }

    const products = catalog.products.map((product) => ({ ...product }));
    const reserved = {};
    const items = (payload.items || []).map((line) => {
      const product = products.find((entry) => entry.id === Number(line.id));
      const quantity = Math.round(Number(line.quantity));
      if (!product || product.active === false) {
        throw new Error(`${line.name || 'An item'} is not available`);
      }
      const already = reserved[product.id] || 0;
      if (!Number.isFinite(quantity) || quantity < 1 || product.stock < already + quantity) {
        throw new Error(`${product.name} does not have enough stock`);
      }
      reserved[product.id] = already + quantity;
      return {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image,
        unit: product.unit,
        category: product.category,
      };
    });
    if (!items.length) throw new Error('Your cart is empty');

    Object.entries(reserved).forEach(([id, quantity]) => {
      const product = products.find((entry) => entry.id === Number(id));
      product.stock -= quantity;
    });

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = {
      id: `FH-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'pending',
      customer: payload.customer,
      payment: {
        method: payload.paymentMethod,
        last4: payload.last4 || '',
        upiId: payload.upiId || '',
      },
      items,
      ...quoteOrder(subtotal, catalog.settings),
    };
    applyCatalog({ ...catalog, products });
    writeLocalOrders([order, ...readLocalOrders()]);
    setOffline(true);
    return order;
  };

  const listed = useMemo(() => visibleProducts(catalog), [catalog]);

  const value = {
    ready,
    offline,
    products: catalog.products || [],
    categories: catalog.categories || [],
    settings: catalog.settings,
    visibleProducts: listed,
    getVisibleProduct: (id) => listed.find((product) => product.id === Number(id)) || null,
    getRelatedProducts: (product, limit = 4) => {
      if (!product) return [];
      return listed
        .filter((item) => item.category === product.category && item.id !== product.id)
        .slice(0, limit);
    },
    saveCatalogPatch,
    placeOrder,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
}
