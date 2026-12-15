import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';

const CartContext = createContext(null);
const KEY = 'shop.cart';
const MAX_QTY = 100; // the server's limit per product

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!Array.isArray(raw)) return [];
    return raw.filter((i) => i && typeof i.productId === 'string' && Number.isInteger(i.quantity) && i.quantity > 0);
  } catch {
    return [];
  }
}

const clamp = (n) => Math.min(MAX_QTY, Math.max(1, n));

function reducer(items, action) {
  switch (action.type) {
    case 'add': {
      const { product, quantity } = action;
      const snapshot = { productId: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl ?? null };
      const existing = items.find((i) => i.productId === product.id);
      if (existing) {
        return items.map((i) =>
          i.productId === product.id ? { ...i, ...snapshot, quantity: clamp(i.quantity + quantity) } : i
        );
      }
      return [...items, { ...snapshot, quantity: clamp(quantity) }];
    }
    case 'setQty':
      return items.map((i) => (i.productId === action.productId ? { ...i, quantity: clamp(action.quantity) } : i));
    case 'remove':
      return items.filter((i) => i.productId !== action.productId);
    case 'clear':
      return [];
    default:
      return items;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  }, [items]);

  const add = useCallback((product, quantity = 1) => dispatch({ type: 'add', product, quantity }), []);
  const setQty = useCallback((productId, quantity) => dispatch({ type: 'setQty', productId, quantity }), []);
  const remove = useCallback((productId) => dispatch({ type: 'remove', productId }), []);
  const clear = useCallback(() => dispatch({ type: 'clear' }), []);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const value = useMemo(() => ({ items, count, add, setQty, remove, clear }), [items, count, add, setQty, remove, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
