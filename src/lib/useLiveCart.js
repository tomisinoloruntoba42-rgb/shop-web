import { useEffect, useState } from 'react';
import { api } from './api';
import { useCart } from '../context/CartContext';

// The cart is stored on this device, so prices and stock in it can be out of date.
// This looks every product up again. (The server always recalculates at checkout anyway.)
export function useLiveCart() {
  const { items } = useCart();
  const [live, setLive] = useState({});
  const [loading, setLoading] = useState(items.length > 0);
  const ids = items.map((i) => i.productId).join(',');

  useEffect(() => {
    if (!ids) {
      setLive({});
      setLoading(false);
      return undefined;
    }
    const controller = new AbortController();
    setLoading(true);
    Promise.all(
      ids.split(',').map((id) =>
        api(`/products/${id}`, { signal: controller.signal })
          .then((r) => [id, r.data])
          .catch((e) => {
            if (e.name === 'AbortError') throw e;
            return [id, e.status === 404 ? null : undefined]; // null = gone, undefined = unknown
          })
      )
    )
      .then((entries) => { setLive(Object.fromEntries(entries)); setLoading(false); })
      .catch((e) => { if (e.name !== 'AbortError') setLoading(false); });
    return () => controller.abort();
  }, [ids]);

  const lines = items.map((item) => {
    const product = live[item.productId];
    const unavailable = product === null || (product && product.stock === 0);
    const price = product?.price ?? item.price;
    const stock = product?.stock;
    const overStock = !unavailable && stock !== undefined && item.quantity > stock;
    return { ...item, price, stock, unavailable, overStock };
  });

  const total = lines.reduce((sum, l) => (l.unavailable ? sum : sum + l.price * l.quantity), 0);
  const hasProblem = lines.some((l) => l.unavailable || l.overStock);
  return { lines, total, loading, hasProblem };
}
