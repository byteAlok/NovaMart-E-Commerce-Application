import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cartApi } from '../api/cart.api.js';
import { AuthContext } from './AuthContext.jsx';

export const CartContext = createContext(null);

const EMPTY_CART = {
  ownerType: 'guest',
  ownerId: '',
  items: [],
  itemCount: 0,
  subtotal: 0,
  currency: 'USD',
};

export function CartProvider({ children }) {
  const { authVersion, loading: authLoading } = useContext(AuthContext);
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshCart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await cartApi.getCart();
      setCart(res.data || EMPTY_CART);
      return res.data;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      refreshCart();
    }
  }, [authLoading, authVersion, refreshCart]);

  const addToCart = useCallback(async (product, quantity = 1) => {
    if (product.stockQuantity !== undefined && Number(product.stockQuantity) <= 0) {
      throw new Error('This product is currently out of stock.');
    }
    const primaryImage =
      product.images?.find((img) => img.isPrimary)?.url ||
      product.images?.[0]?.url ||
      null;

    const res = await cartApi.addItem({
      productId: product.id,
      sellerId: product.sellerId,
      productTitle: product.title,
      productImage: primaryImage,
      unitPrice: product.price,
      quantity,
      currency: product.currency || 'USD',
    });
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const updateQuantity = useCallback(async (productId, quantity) => {
    const res = await cartApi.updateItemQuantity(productId, quantity);
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const removeItem = useCallback(async (productId) => {
    const res = await cartApi.removeItem(productId);
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const clearCart = useCallback(async () => {
    const res = await cartApi.clearCart();
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const value = useMemo(
    () => ({
      cart,
      items: cart.items || [],
      itemCount: cart.itemCount || 0,
      subtotal: cart.subtotal || 0,
      currency: cart.currency || 'USD',
      loading,
      error,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [cart, loading, error, refreshCart, addToCart, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
