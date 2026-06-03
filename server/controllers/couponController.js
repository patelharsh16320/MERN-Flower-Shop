const Coupon = require('../models/Coupon');

const toPublicCoupon = (coupon) => ({
  code: coupon.code,
  discountPercentage: coupon.discountPercentage,
  minOrderAmount: coupon.minOrderAmount,
  maxDiscountAmount: coupon.maxDiscountAmount,
  expiresAt: coupon.expiresAt,
});

const validateCouponForAmount = (coupon, amount) => {
  if (!coupon || !coupon.isActive) return { valid: false, message: 'Invalid coupon code' };
  if (new Date(coupon.expiresAt).getTime() < Date.now()) return { valid: false, message: 'Coupon has expired' };
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) return { valid: false, message: 'Coupon usage limit reached' };
  if (amount < coupon.minOrderAmount) {
    return { valid: false, message: `Minimum order amount is Rs. ${coupon.minOrderAmount}` };
  }

  const percentageDiscount = Math.round((amount * coupon.discountPercentage) / 100);
  const discountAmount = coupon.maxDiscountAmount > 0
    ? Math.min(percentageDiscount, coupon.maxDiscountAmount)
    : percentageDiscount;

  return {
    valid: true,
    discountAmount,
    coupon: toPublicCoupon(coupon),
  };
};

exports.validateCoupon = async (req, res) => {
  try {
    const { code, amount } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code is required' });

    const normalizedCode = String(code).trim().toUpperCase();
    const orderAmount = Number(amount || 0);

    const coupon = await Coupon.findOne({ code: normalizedCode });
    const result = validateCouponForAmount(coupon, orderAmount);

    if (!result.valid) {
      return res.status(400).json({ success: false, message: result.message });
    }

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createCoupon = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      code: String(req.body.code || '').trim().toUpperCase(),
    };

    const coupon = await Coupon.create(payload);
    res.status(201).json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (payload.code) payload.code = String(payload.code).trim().toUpperCase();

    const coupon = await Coupon.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });

    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found' });
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.findValidCouponByCode = async (code, amount) => {
  const normalizedCode = String(code || '').trim().toUpperCase();
  if (!normalizedCode) return { valid: false, message: 'Coupon code is required' };

  const coupon = await Coupon.findOne({ code: normalizedCode });
  return validateCouponForAmount(coupon, Number(amount || 0));
};

exports.incrementCouponUsage = async (code) => {
  const normalizedCode = String(code || '').trim().toUpperCase();
  if (!normalizedCode) return;
  await Coupon.findOneAndUpdate({ code: normalizedCode }, { $inc: { usedCount: 1 } });
};

exports.decrementCouponUsage = async (code) => {
  const normalizedCode = String(code || '').trim().toUpperCase();
  if (!normalizedCode) return;
  await Coupon.findOneAndUpdate(
    { code: normalizedCode, usedCount: { $gt: 0 } },
    { $inc: { usedCount: -1 } }
  );
};
