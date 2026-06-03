const mongoose = require('mongoose');

const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true, sparse: true },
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

productSchema.pre('save', async function (next) {
  if (!this.isModified('name') && this.slug) return next();
  let base = slugify(this.name);
  let slug = base;
  let i = 1;
  while (await this.constructor.exists({ slug, _id: { $ne: this._id } })) {
    slug = `${base}-${i++}`;
  }
  this.slug = slug;
  next();
});

module.exports = mongoose.model('Product', productSchema);
