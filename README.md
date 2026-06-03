# 🌸 Flower Shop — Full Stack MERN App

A full-featured flower shop e-commerce application built with React 18, Node.js/Express, and MongoDB. Includes a customer-facing storefront and a complete admin panel.

## Project Structure

```
flower_shop/
├── client/                        # React 18 frontend (http://localhost:3000)
│   └── src/
│       ├── components/
│       │   └── common/            # Navbar, Footer, ProductCard
│       ├── context/               # AuthContext, CartContext, WishlistContext
│       ├── pages/
│       │   ├── admin/             # Dashboard, Products, Orders, Users, Coupons, Reviews
│       │   ├── user/              # Profile, Orders, OrderDetail, Wishlist
│       │   └── ...                # Home, Shop, ProductDetail, Cart, Checkout, Auth pages
│       └── utils/api.js           # Axios instance (reads REACT_APP_API_URL)
│
└── server/                        # Express backend (http://localhost:5000)
    ├── controllers/               # authController, productController, orderController,
    │                              # cartController, wishlistController, reviewController,
    │                              # couponController, userController, adminController
    ├── models/                    # User, Product, Order, Cart, Wishlist, Review, Coupon
    ├── routes/                    # One file per resource + adminRoutes
    ├── middleware/auth.js          # protect (JWT) + adminOnly
    ├── uploads/                   # Multer-served product images
    └── seed.js                    # Demo data seeder
```

## Prerequisites

- Node.js 16+ (or Bun 1.x for the client)
- MongoDB running locally on port 27017

## Quick Start

### 1. Start MongoDB
```bash
mongod
# or: brew services start mongodb-community
```

### 2. Start Backend
```bash
cd server
npm install
npm run dev      # nodemon hot-reload on port 5000
```

### 3. Start Frontend
```bash
cd client
bun install      # or: npm install
bun start        # or: npm start  → http://localhost:3000
```

## Environment Files

### `server/.env`
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/flower_shop
JWT_SECRET=flowershop_super_secret_jwt_key_2024_change_in_production
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### `client/.env`
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Seed Database

```bash
cd server
node seed.js
```

Creates demo products and two accounts:

| Role  | Email                | Password |
|-------|----------------------|----------|
| Admin | admin@flowershop.com | admin123 |
| User  | user@flowershop.com  | user123  |

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint           | Auth   | Description               |
|--------|--------------------|--------|---------------------------|
| POST   | /register          | Public | Register new user         |
| POST   | /login             | Public | Login, returns JWT        |
| GET    | /me                | JWT    | Get current user          |
| POST   | /forgot-password   | Public | Request password reset    |
| POST   | /reset-password    | Public | Reset with token          |

### Products (`/api/products`)
| Method | Endpoint          | Auth   | Description                              |
|--------|-------------------|--------|------------------------------------------|
| GET    | /                 | Public | List — supports filter, sort, search, page |
| GET    | /featured         | Public | Featured products                        |
| GET    | /:slug            | Public | Single product by slug or ObjectId       |
| POST   | /                 | Admin  | Create product                           |
| PUT    | /:id              | Admin  | Update product (slug auto-regenerates)   |
| DELETE | /:id              | Admin  | Soft-delete product                      |

### Cart (`/api/cart`)
| Method | Endpoint              | Auth | Description              |
|--------|-----------------------|------|--------------------------|
| GET    | /                     | JWT  | Get cart (items + saved) |
| POST   | /add                  | JWT  | Add item                 |
| PUT    | /item/:id             | JWT  | Update item quantity     |
| DELETE | /remove/:productId    | JWT  | Remove item              |
| DELETE | /clear                | JWT  | Clear cart               |
| POST   | /save-for-later       | JWT  | Move item to saved       |
| POST   | /move-to-cart         | JWT  | Move saved item to cart  |
| DELETE | /saved/:productId     | JWT  | Remove saved item        |

### Orders (`/api/orders`)
| Method | Endpoint              | Auth | Description             |
|--------|-----------------------|------|-------------------------|
| POST   | /                     | JWT  | Create order (+ coupon) |
| GET    | /my-orders            | JWT  | User's order history    |
| GET    | /:id                  | JWT  | Order detail            |
| PUT    | /:id/cancel           | JWT  | Cancel order            |

### Wishlist (`/api/wishlist`)
| Method | Endpoint              | Auth | Description       |
|--------|-----------------------|------|-------------------|
| GET    | /                     | JWT  | Get wishlist      |
| POST   | /toggle               | JWT  | Toggle item       |
| DELETE | /:productId           | JWT  | Remove item       |

### Reviews (`/api/reviews`)
| Method | Endpoint                    | Auth   | Description             |
|--------|-----------------------------|--------|-------------------------|
| GET    | /product/:productId         | Public | Reviews for a product   |
| POST   | /                           | JWT    | Add/update review       |
| DELETE | /:id                        | JWT    | Delete own review       |

### Coupons (`/api/coupons`)
| Method | Endpoint  | Auth | Description                   |
|--------|-----------|------|-------------------------------|
| POST   | /validate | JWT  | Validate coupon & get discount |

### Users (`/api/users`)
| Method | Endpoint             | Auth | Description            |
|--------|----------------------|------|------------------------|
| GET    | /profile             | JWT  | Get own profile        |
| PUT    | /profile             | JWT  | Update profile/address |
| PUT    | /change-password     | JWT  | Change password        |

### Admin (`/api/admin`)
| Method | Endpoint                    | Auth  | Description                |
|--------|-----------------------------|-------|----------------------------|
| GET    | /dashboard                  | Admin | Stats overview             |
| GET    | /revenue-chart              | Admin | Revenue data               |
| GET    | /users                      | Admin | All users (paginated)      |
| PUT    | /users/:id/status           | Admin | Block / unblock user       |
| GET    | /orders                     | Admin | All orders (paginated)     |
| PUT    | /orders/:id/status          | Admin | Update status + tracking # |
| GET    | /products                   | Admin | All products               |
| GET    | /reviews                    | Admin | All reviews (searchable)   |
| DELETE | /reviews/:id                | Admin | Delete a review            |
| GET    | /coupons                    | Admin | All coupons                |
| POST   | /coupons                    | Admin | Create coupon              |
| PUT    | /coupons/:id                | Admin | Update coupon              |
| DELETE | /coupons/:id                | Admin | Delete coupon              |

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, React Router v6, Axios, React Hot Toast |
| Backend   | Node.js, Express 4, Multer, express-validator   |
| Auth      | JWT (jsonwebtoken), bcryptjs                    |
| Database  | MongoDB, Mongoose ODM                           |
| Dev tools | Nodemon (server), Bun (client dev)              |

---

## Features

### Customer

#### Authentication & Profile
- Register, Login, Logout (JWT stored in localStorage)
- Forgot Password / Reset Password (token in API response — no email configured yet)
- Profile management, change password, multiple saved addresses

#### Product Catalog
- Browse with category & occasion filters, price range, search, and sort
- SEO-friendly slug URLs — `/product/golden-marigold-basket`
- Product image gallery, ratings & reviews, related products section

#### Cart & Wishlist
- Add / update / remove cart items
- Save for Later — move items between cart and a saved list
- Wishlist with one-click Move to Cart

#### Checkout & Orders
- Multi-step checkout (address → payment → confirm)
- Coupon / discount code support with real-time validation
- Supported payment UI: UPI / Card / Net Banking / Cash on Delivery _(no live gateway)_
- Order history, per-order status tracker (stepper), tracking number display
- Cancel order (coupon usage automatically decremented)

### Admin Panel

| Area        | Capabilities                                                                 |
|-------------|------------------------------------------------------------------------------|
| Dashboard   | Revenue chart, total orders/users/products stats                             |
| Products    | Full CRUD, image upload, auto-slug generation, link to live product page     |
| Orders      | List all orders, update status (Pending → Processing → Shipped → Delivered), add tracking number |
| Users       | Search, paginate, view order count, block / unblock                          |
| Coupons     | Create/edit/delete coupons — discount %, min order, max cap, usage limit, expiry, active toggle |
| Reviews     | View all reviews with user/product info, search, delete                       |

---

## Known Limitations / Not Yet Implemented

| Feature                        | Status                                      |
|--------------------------------|---------------------------------------------|
| Email delivery                 | Nodemailer not configured — reset token returned in API response |
| Payment gateway                | UI options exist; no Razorpay/Stripe/PayPal integration |
| Invoice PDF generation         | Not implemented                             |
| Refund management workflow     | Not implemented                             |
| Review moderation (approve/hide) | Delete only; no approve/hide status        |
| Product variants (size/color)  | Color field exists; no separate variant entities |
| Order confirmation emails      | Not implemented                             |
