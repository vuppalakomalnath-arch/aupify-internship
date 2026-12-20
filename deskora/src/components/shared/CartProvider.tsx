'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { CartItemInput, CartSummary } from '@/types/domain';

const EMPTY_CART: CartSummary = {
  lines: [],
  itemCount: 0,
  subtotalPaise: 0,
  shippingPaise: 0,
  taxPaise: 0,
  totalPaise: 0,
  freeShippingThresholdPaise: 1_500_000,
  hasUnavailableItems: false,
};

interface CartContextValue {
  cart: CartSummary;
  loading: boolean;
  error: string | null;
  announcement: string;
  refreshCart: () => Promise<void>;
  addToCart: (item: CartItemInput) => Promise<boolean>;
  addBatchToCart: (items: CartItemInput[]) => Promise<boolean>;
  updateQuantity: (productId: string, variantId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string, variantId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartSummary>(EMPTY_CART);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const refreshCart = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch('/api/cart', { cache: 'no-store' });
      if (!res.ok) throw new Error('Unable to load cart.');
      const data = (await res.json()) as CartSummary;
      setCart(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load cart.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/cart', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Unable to load cart.');
        return (await res.json()) as CartSummary;
      })
      .then((data) => {
        if (!active) return;
        setCart(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load cart.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addToCart = useCallback(async (item: CartItemInput) => {
    try {
      setError(null);
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? 'Could not add item to cart.');
      }
      const data = (await res.json()) as CartSummary;
      setCart(data);
      setAnnouncement(`Added to cart. ${data.itemCount} items total.`);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not add item to cart.';
      setError(msg);
      setAnnouncement(msg);
      return false;
    }
  }, []);

  const addBatchToCart = useCallback(async (items: CartItemInput[]) => {
    if (items.length === 0) return false;
    try {
      setError(null);
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? 'Could not add workspace items to cart.');
      }
      const data = (await res.json()) as CartSummary;
      setCart(data);
      setAnnouncement(`Added ${items.length} workspace items to cart.`);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not add workspace items to cart.';
      setError(msg);
      setAnnouncement(msg);
      return false;
    }
  }, []);

  const updateQuantity = useCallback(
    async (productId: string, variantId: string, quantity: number) => {
      try {
        setError(null);
        const res = await fetch('/api/cart', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productId, variantId, quantity }),
        });
        if (!res.ok) throw new Error('Could not update cart quantity.');
        const data = (await res.json()) as CartSummary;
        setCart(data);
        setAnnouncement(`Cart updated. ${data.itemCount} items total.`);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Could not update cart quantity.');
      }
    },
    [],
  );

  const removeItem = useCallback(async (productId: string, variantId: string) => {
    try {
      setError(null);
      const qs = new URLSearchParams({ productId, variantId });
      const res = await fetch(`/api/cart?${qs.toString()}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not remove item.');
      const data = (await res.json()) as CartSummary;
      setCart(data);
      setAnnouncement(`Removed item from cart.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove item.');
    }
  }, []);

  const clearCart = useCallback(async () => {
    try {
      const res = await fetch('/api/cart', { method: 'DELETE' });
      if (!res.ok) throw new Error('Could not clear cart.');
      const data = (await res.json()) as CartSummary;
      setCart(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear cart.');
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        error,
        announcement,
        refreshCart,
        addToCart,
        addBatchToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider.');
  }
  return ctx;
}
