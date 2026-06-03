import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user) fetchCart();
    else setCart(null);
  }, [user]);

  const fetchCart = async () => {
    try {
      const { data } = await api.get('/cart');
      setCart(data.cart);
    } catch (err) {
      console.error('Cart fetch error', err);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    if (!user) { toast.error('Please login to add items to cart'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/cart/add', { productId, quantity });
      setCart(data.cart);
      toast.success('Added to cart! 🛒');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setLoading(false);
    }
  };

  const updateItem = async (itemId, quantity) => {
    try {
      const { data } = await api.put(`/cart/item/${itemId}`, { quantity });
      setCart(data.cart);
    } catch (err) {
      toast.error('Failed to update cart');
    }
  };

  const removeItem = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/remove/${productId}`);
      setCart(data.cart);
      toast.success('Removed from cart');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      await api.delete('/cart/clear');
      setCart(prev => (prev ? { ...prev, items: [] } : { items: [] }));
    } catch (err) {
      console.error(err);
    }
  };

  const saveForLater = async (productId) => {
    try {
      const { data } = await api.post('/cart/save-for-later', { productId });
      setCart(data.cart);
      toast.success('Saved for later');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save for later');
    }
  };

  const moveToCart = async (productId) => {
    try {
      const { data } = await api.post('/cart/move-to-cart', { productId });
      setCart(data.cart);
      toast.success('Moved to cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to move to cart');
    }
  };

  const removeSavedItem = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/saved/${productId}`);
      setCart(data.cart);
      toast.success('Removed saved item');
    } catch (err) {
      toast.error('Failed to remove saved item');
    }
  };

  const cartCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const cartTotal = cart?.items?.reduce((sum, item) => {
    const price = item.product?.discountPrice || item.product?.price || 0;
    return sum + price * item.quantity;
  }, 0) || 0;

  return (
    <CartContext.Provider value={{ cart, cartCount, cartTotal, loading, addToCart, updateItem, removeItem, clearCart, fetchCart, saveForLater, moveToCart, removeSavedItem }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
