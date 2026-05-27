const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: 0 },
  category: {
    type: String,
    required: true,
    enum: ['Rose', 'Tulip', 'Lily', 'Sunflower', 'Orchid', 'Daisy', 'Carnation', 'Marigold', 'Lavender', 'Bouquet', 'Exotic', 'Seasonal']
  },
  images: [{ type: String }],
  stock: { type: Number, required: true, default: 0 },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  tags: [String],
  color: { type: String, default: '' },
  occasion: {
    type: String,
    enum: ['Birthday', 'Wedding', 'Anniversary', 'Valentine', 'Funeral', 'Graduation', 'General'],
    default: 'General'
  },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Product', productSchema);
