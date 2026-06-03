import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

// Layout
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// User pages
import Profile from './pages/user/Profile';
import Orders from './pages/user/Orders';
import OrderDetail from './pages/user/OrderDetail';
import Wishlist from './pages/user/Wishlist';

// Admin pages
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AdminUsers from './pages/admin/Users';
import AddEditProduct from './pages/admin/AddEditProduct';
import AdminCoupons from './pages/admin/Coupons';
import AdminReviews from './pages/admin/Reviews';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="spinner" />;
  return user?.role === 'admin' ? children : <Navigate to="/" />;
};

const UserLayout = ({ children }) => (
  <>
    <Navbar />
    <main>{children}</main>
    <Footer />
  </>
);

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<UserLayout><Home /></UserLayout>} />
      <Route path="/shop" element={<UserLayout><Shop /></UserLayout>} />
      <Route path="/product/:slug" element={<UserLayout><ProductDetail /></UserLayout>} />
      <Route path="/cart" element={<UserLayout><Cart /></UserLayout>} />
      <Route path="/login" element={<UserLayout><Login /></UserLayout>} />
      <Route path="/register" element={<UserLayout><Register /></UserLayout>} />
      <Route path="/forgot-password" element={<UserLayout><ForgotPassword /></UserLayout>} />
      <Route path="/reset-password/:token" element={<UserLayout><ResetPassword /></UserLayout>} />

      <Route path="/checkout" element={<ProtectedRoute><UserLayout><Checkout /></UserLayout></ProtectedRoute>} />
      <Route path="/order-success/:id" element={<ProtectedRoute><UserLayout><OrderSuccess /></UserLayout></ProtectedRoute>} />

      <Route path="/profile" element={<ProtectedRoute><UserLayout><Profile /></UserLayout></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><UserLayout><Orders /></UserLayout></ProtectedRoute>} />
      <Route path="/orders/:id" element={<ProtectedRoute><UserLayout><OrderDetail /></UserLayout></ProtectedRoute>} />
      <Route path="/wishlist" element={<ProtectedRoute><UserLayout><Wishlist /></UserLayout></ProtectedRoute>} />

      <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="products/add" element={<AddEditProduct />} />
        <Route path="products/edit/:id" element={<AddEditProduct />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="coupons" element={<AdminCoupons />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppRoutes />
            <Toaster position="top-right" toastOptions={{ style: { borderRadius: '12px', fontFamily: 'Nunito, sans-serif', fontSize: '14px' } }} />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
