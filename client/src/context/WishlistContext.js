import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) fetchWishlist();
    else setWishlist(null);
  }, [user]);

  const fetchWishlist = async () => {
    try {
      const { data } = await api.get('/wishlist');
      setWishlist(data.wishlist);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleWishlist = async (productId) => {
    if (!user) { toast.error('Please login to add to wishlist'); return; }
    try {
      const { data } = await api.post('/wishlist/toggle', { productId });
      setWishlist(data.wishlist);
      toast.success(data.added ? 'Added to wishlist ❤️' : 'Removed from wishlist');
    } catch (err) {
      toast.error('Failed to update wishlist');
    }
  };

  const isInWishlist = (productId) => {
    return wishlist?.products?.some(p => p._id === productId || p === productId);
  };

  return (
    <WishlistContext.Provider value={{ wishlist, toggleWishlist, isInWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
