#!/bin/bash
echo "🌸 Setting up Flower Shop..."

echo ""
echo "📦 Installing server dependencies..."
cd server && npm install
cd ..

echo ""
echo "📦 Installing client dependencies..."
cd client && npm install
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "To run the app:"
echo "  Terminal 1: cd server && npm run dev"
echo "  Terminal 2: cd client && npm start"
echo ""
echo "Demo accounts (after seeding):"
echo "  Admin: admin@flowershop.com / admin123"
echo "  User:  user@flowershop.com  / user123"
echo ""
echo "To seed demo data: cd server && node seed.js"
