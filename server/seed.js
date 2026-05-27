const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/Product');

dotenv.config();

const products = [
  { name: 'Red Rose Bouquet', description: 'A stunning bouquet of 12 fresh red roses, perfect for expressing love and passion.', price: 599, discountPrice: 499, category: 'Rose', stock: 50, rating: 4.8, numReviews: 124, tags: ['love', 'romance', 'valentine'], color: 'Red', occasion: 'Valentine', isFeatured: true, images: ['https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=400'] },
  { name: 'Pink Tulip Bunch', description: 'Fresh pink tulips hand-picked from our garden, a symbol of happiness and elegance.', price: 399, discountPrice: 349, category: 'Tulip', stock: 40, rating: 4.6, numReviews: 89, tags: ['pink', 'spring', 'elegant'], color: 'Pink', occasion: 'Birthday', isFeatured: true, images: ['https://images.unsplash.com/photo-1490750967868-88df5691cc01?w=400'] },
  { name: 'White Lily Arrangement', description: 'Elegant white lilies arranged beautifully, symbolizing purity and devotion.', price: 699, discountPrice: 0, category: 'Lily', stock: 30, rating: 4.9, numReviews: 67, tags: ['white', 'pure', 'wedding'], color: 'White', occasion: 'Wedding', isFeatured: true, images: ['https://images.unsplash.com/photo-1463197600143-5ae2a50f0000?w=400'] },
  { name: 'Sunflower Delight', description: 'Bright and cheerful sunflowers to bring sunshine into any space.', price: 349, discountPrice: 299, category: 'Sunflower', stock: 60, rating: 4.7, numReviews: 156, tags: ['yellow', 'cheerful', 'summer'], color: 'Yellow', occasion: 'Birthday', isFeatured: true, images: ['https://images.unsplash.com/photo-1470509037663-253afd7f0f51?w=400'] },
  { name: 'Purple Orchid Plant', description: 'Exotic purple orchids that bloom for weeks, a sophisticated gift.', price: 899, discountPrice: 799, category: 'Orchid', stock: 20, rating: 4.9, numReviews: 45, tags: ['exotic', 'purple', 'luxury'], color: 'Purple', occasion: 'Anniversary', isFeatured: true, images: ['https://images.unsplash.com/photo-1566542850612-fffeac95a7e4?w=400'] },
  { name: 'Mixed Daisy Bunch', description: 'Colorful daisies mixed in a cheerful arrangement, perfect for brightening up any day.', price: 299, discountPrice: 249, category: 'Daisy', stock: 70, rating: 4.5, numReviews: 203, tags: ['colorful', 'cheerful', 'mixed'], color: 'Mixed', occasion: 'General', isFeatured: false, images: ['https://images.unsplash.com/photo-1455659817273-f96807779a8a?w=400'] },
  { name: 'Red Carnation Bouquet', description: 'Classic red carnations representing deep love and admiration.', price: 449, discountPrice: 399, category: 'Carnation', stock: 45, rating: 4.4, numReviews: 78, tags: ['red', 'classic', 'love'], color: 'Red', occasion: 'Valentine', isFeatured: false, images: ['https://images.unsplash.com/photo-1508610048659-a06b669e3321?w=400'] },
  { name: 'Orange Marigold Garland', description: 'Traditional orange marigolds perfect for festivals and celebrations.', price: 199, discountPrice: 0, category: 'Marigold', stock: 100, rating: 4.3, numReviews: 312, tags: ['festival', 'traditional', 'orange'], color: 'Orange', occasion: 'General', isFeatured: false, images: ['https://images.unsplash.com/photo-1447329046053-0b77e6db28be?w=400'] },
  { name: 'Lavender Bundle', description: 'Aromatic lavender bundles bringing calm and tranquility to your space.', price: 329, discountPrice: 299, category: 'Lavender', stock: 55, rating: 4.7, numReviews: 134, tags: ['aromatic', 'purple', 'calming'], color: 'Purple', occasion: 'General', isFeatured: true, images: ['https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=400'] },
  { name: 'Grand Wedding Bouquet', description: 'An exquisite mix of roses, lilies, and orchids for the perfect wedding day.', price: 1999, discountPrice: 1799, category: 'Bouquet', stock: 15, rating: 5.0, numReviews: 28, tags: ['wedding', 'grand', 'luxury'], color: 'White', occasion: 'Wedding', isFeatured: true, images: ['https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=400'] },
  { name: 'Birthday Surprise Box', description: 'A delightful flower box with mixed blooms perfect for birthday celebrations.', price: 799, discountPrice: 699, category: 'Bouquet', stock: 35, rating: 4.8, numReviews: 92, tags: ['birthday', 'box', 'mixed'], color: 'Mixed', occasion: 'Birthday', isFeatured: false, images: ['https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=400'] },
  { name: 'Exotic Bird of Paradise', description: 'Striking orange bird of paradise flowers that make a bold statement.', price: 1299, discountPrice: 1099, category: 'Exotic', stock: 18, rating: 4.9, numReviews: 33, tags: ['exotic', 'orange', 'statement'], color: 'Orange', occasion: 'Anniversary', isFeatured: false, images: ['https://images.unsplash.com/photo-1518895312237-a9e23508077d?w=400'] },
  { name: 'Spring Mix Seasonal', description: 'Fresh seasonal spring flowers arranged in a vibrant and colorful display.', price: 449, discountPrice: 399, category: 'Seasonal', stock: 40, rating: 4.6, numReviews: 67, tags: ['spring', 'seasonal', 'fresh'], color: 'Mixed', occasion: 'General', isFeatured: false, images: ['https://images.unsplash.com/photo-1490750967868-88df5691cc01?w=400'] },
  { name: 'Yellow Tulip Bouquet', description: 'Bright yellow tulips symbolizing happiness, sunshine and new beginnings.', price: 499, discountPrice: 449, category: 'Tulip', stock: 35, rating: 4.5, numReviews: 56, tags: ['yellow', 'happiness', 'tulip'], color: 'Yellow', occasion: 'Birthday', isFeatured: false, images: ['https://images.unsplash.com/photo-1548094990-c16ca90f1f0d?w=400'] },
  { name: 'Graduation Rose Bouquet', description: 'Celebrate academic achievement with this elegant rose bouquet in school colors.', price: 649, discountPrice: 599, category: 'Rose', stock: 25, rating: 4.7, numReviews: 41, tags: ['graduation', 'celebration', 'achievement'], color: 'Mixed', occasion: 'Graduation', isFeatured: false, images: ['https://images.unsplash.com/photo-1531973576160-7125cd663d86?w=400'] },
  { name: 'Sympathy White Lily', description: 'Dignified white lilies for expressing condolences and peaceful remembrance.', price: 749, discountPrice: 699, category: 'Lily', stock: 20, rating: 4.8, numReviews: 29, tags: ['sympathy', 'white', 'peaceful'], color: 'White', occasion: 'Funeral', isFeatured: false, images: ['https://images.unsplash.com/photo-1463197600143-5ae2a50f0000?w=400'] },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/flower_shop');
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    await User.deleteMany({});

    await Product.insertMany(products);
    console.log(`✅ ${products.length} products seeded`);

    // Create admin user
    await User.create({
      name: 'Admin User',
      email: 'admin@flowershop.com',
      password: 'admin123',
      role: 'admin',
      phone: '9999999999'
    });

    // Create demo user
    await User.create({
      name: 'Demo User',
      email: 'user@flowershop.com',
      password: 'user123',
      role: 'user',
      phone: '8888888888'
    });

    console.log('✅ Users seeded');
    console.log('\n🌸 Seed completed!');
    console.log('Admin: admin@flowershop.com / admin123');
    console.log('User:  user@flowershop.com / user123');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seedDB();
