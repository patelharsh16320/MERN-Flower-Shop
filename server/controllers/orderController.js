const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const {
  findValidCouponByCode,
  incrementCouponUsage,
  decrementCouponUsage,
} = require('./couponController');

exports.createOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, notes, couponCode } = req.body;
    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }
    // Calculate prices
    let itemsPrice = 0;
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ success: false, message: `Product not found: ${item.product}` });
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
      }
      itemsPrice += (product.discountPrice || product.price) * item.quantity;
      // Deduct stock
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }
    const shippingPrice = itemsPrice > 500 ? 0 : 50;
    const taxPrice = Math.round(itemsPrice * 0.05);
    let discountAmount = 0;
    let normalizedCouponCode = '';

    if (couponCode) {
      const couponResult = await findValidCouponByCode(couponCode, itemsPrice);
      if (!couponResult.valid) {
        return res.status(400).json({ success: false, message: couponResult.message });
      }

      discountAmount = couponResult.discountAmount;
      normalizedCouponCode = couponResult.coupon.code;
    }

    const totalPrice = Math.max(0, itemsPrice + shippingPrice + taxPrice - discountAmount);

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || 'COD',
      itemsPrice,
      shippingPrice,
      taxPrice,
      discountAmount,
      couponCode: normalizedCouponCode,
      totalPrice,
      notes
    });

    if (normalizedCouponCode) {
      await incrementCouponUsage(normalizedCouponCode);
    }

    // Clear cart
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    await order.populate('orderItems.product', 'name images');
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('orderItems.product', 'name images price')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('orderItems.product', 'name images price');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: 'Not authorized' });
    if (['shipped', 'delivered'].includes(order.orderStatus)) {
      return res.status(400).json({ success: false, message: 'Cannot cancel this order' });
    }
    if (!reason || reason.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Please provide a cancellation reason (min 5 chars)' });
    }
    // Restore stock
    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
    order.orderStatus = 'cancelled';
    order.cancellationReason = reason.trim();
    order.cancelledAt = new Date();
    await order.save();

    if (order.couponCode) {
      await decrementCouponUsage(order.couponCode);
    }

    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
