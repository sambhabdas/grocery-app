import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const CartContext = createContext();

const itemId = (item) => item?.id ?? item?._id;

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(
            parsed
              .filter((item) => item && itemId(item) != null && item.name && item.price)
              .map((item) => ({
                ...item,
                id: itemId(item),
                quantity: Math.max(1, Number(item.quantity) || 1),
              }))
          );
        }
      }
    } catch (error) {
      console.error('Could not read saved cart', error);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  const showNotice = (product, quantity) => {
    setNotice({
      id: itemId(product),
      name: product.name,
      quantity,
    });
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 2800);
  };

  const addToCart = (product, quantity = 1) => {
    const id = itemId(product);
    if (id == null) return;
    const qty = Math.max(1, Number(quantity) || 1);

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => itemId(item) === id);
      if (existingItem) {
        return prevCart.map((item) =>
          itemId(item) === id
            ? { ...item, id, quantity: Math.min(99, item.quantity + qty) }
            : item
        );
      }
      return [
        ...prevCart,
        {
          id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          unit: product.unit,
          quantity: Math.min(99, qty),
        },
      ];
    });
    showNotice(product, qty);
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) => prevCart.filter((item) => itemId(item) !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty < 1) return;
    setCart((prevCart) =>
      prevCart.map((item) =>
        itemId(item) === productId ? { ...item, quantity: Math.min(99, qty) } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const getCartCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        ready,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartTotal,
        getCartCount,
      }}
    >
      {children}
      {notice && (
        <div className="fixed bottom-4 right-4 z-[70] w-[min(100%-2rem,22rem)] animate-slideUp rounded-xl border border-primary/15 bg-white p-4 shadow-2xl">
          <p className="text-sm font-semibold text-text">Added to cart</p>
          <p className="mt-1 text-sm text-gray-600">
            {notice.quantity} × {notice.name}
          </p>
          <Link
            href="/cart"
            onClick={() => setNotice(null)}
            className="mt-3 inline-flex text-sm font-semibold text-primary hover:text-secondary"
          >
            View cart
          </Link>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
