const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getAllUsers,
  updateUserStatus,
  getAllOrders,
  updateOrderStatus,
  getRevenueChart,
} = require('../controllers/adminController');
const {
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} = require('../controllers/couponController');
const { getAllReviews, deleteReview } = require('../controllers/reviewController');
const { getProducts, createProduct, updateProduct, deleteProduct } = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

// Dashboard & analytics
router.get('/dashboard', getDashboard);
router.get('/revenue-chart', getRevenueChart);

// Users
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);

// Orders
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Coupons
router.get('/coupons', getAllCoupons);
router.post('/coupons', createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);

// Reviews / comments
router.get('/reviews', getAllReviews);
router.delete('/reviews/:id', deleteReview);

// Products (admin manages via admin routes too)
router.get('/products', getProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

module.exports = router;
