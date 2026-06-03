const Review = require('../models/Review');
const Product = require('../models/Product');

const refreshProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const avgRating = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  await Product.findByIdAndUpdate(productId, {
    rating: Number(avgRating.toFixed(1)),
    numReviews: reviews.length,
  });
};

exports.addReview = async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    if (!productId) return res.status(400).json({ success: false, message: 'productId is required' });
    if (!comment?.trim()) return res.status(400).json({ success: false, message: 'Comment is required' });
    if (!Number.isInteger(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    let review = await Review.findOne({ user: req.user._id, product: productId });
    const isUpdate = !!review;
    let message = 'Review submitted';

    if (review) {
      review.rating = Number(rating);
      review.comment = comment.trim();
      await review.save();
      message = 'Review updated';
    } else {
      review = await Review.create({
        user: req.user._id,
        product: productId,
        rating: Number(rating),
        comment: comment.trim(),
      });
    }

    await refreshProductRating(productId);
    await review.populate('user', 'name avatar');
    res.status(isUpdate ? 200 : 201).json({ success: true, message, review });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProductReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const query = search
      ? {
          comment: { $regex: search, $options: 'i' },
        }
      : {};

    const total = await Review.countDocuments(query);
    const reviews = await Review.find(query)
      .populate('user', 'name email')
      .populate('product', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      reviews,
      total,
      pages: Math.ceil(total / Number(limit)),
      page: Number(page),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    const productId = review.product;
    await review.deleteOne();
    await refreshProductRating(productId);
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
