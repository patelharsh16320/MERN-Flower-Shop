# 🌸 Flower Shop — Full Stack App

A complete flower shop e-commerce application built with React, Node.js/Express, and MongoDB.

## Project Structure

```
flower_shop/
├── client/          # React frontend (http://localhost:3000)
│   ├── src/
│   │   ├── components/   # Navbar, Footer, ProductCard
│   │   ├── context/      # AuthContext, CartContext, WishlistContext
│   │   ├── pages/        # All page components
│   │   └── utils/api.js  # Axios instance (reads REACT_APP_API_URL)
│   └── .env             # REACT_APP_API_URL=http://localhost:5000/api
│
└── server/          # Express backend (http://localhost:5000)
    ├── controllers/ # Route logic
    ├── models/      # Mongoose schemas
    ├── routes/      # API routes
    ├── middleware/  # Auth (JWT protect + adminOnly)
    └── .env         # MONGO_URI, JWT_SECRET, PORT, CLIENT_URL
```

## Prerequisites

- Node.js 16+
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
npm run dev      # uses nodemon for hot-reload
# or: npm start
```

### 3. Start Frontend
```bash
cd client
npm install
npm start
```

App is now live at **http://localhost:3000**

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

## Seed Database (Optional)

```bash
cd server
node seed.js
```

This creates demo products and two user accounts:

| Role  | Email                    | Password |
|-------|--------------------------|----------|
| Admin | admin@flowershop.com     | admin123 |
| User  | user@flowershop.com      | user123  |

## API Endpoints

### Auth
| Method | Endpoint           | Auth     | Description         |
|--------|--------------------|----------|---------------------|
| POST   | /api/auth/register | Public   | Register new user   |
| POST   | /api/auth/login    | Public   | Login               |
| GET    | /api/auth/me       | JWT      | Get current user    |

### Products
| Method | Endpoint              | Auth     | Description         |
|--------|-----------------------|----------|---------------------|
| GET    | /api/products         | Public   | List (filter/sort)  |
| GET    | /api/products/featured| Public   | Featured products   |
| GET    | /api/products/:id     | Public   | Single product      |
| POST   | /api/products         | Admin    | Create product      |
| PUT    | /api/products/:id     | Admin    | Update product      |
| DELETE | /api/products/:id     | Admin    | Soft-delete product |

### Cart
| Method | Endpoint              | Auth | Description        |
|--------|-----------------------|------|--------------------|
| GET    | /api/cart             | JWT  | Get user cart      |
| POST   | /api/cart/add         | JWT  | Add item           |
| PUT    | /api/cart/item/:id    | JWT  | Update item qty    |
| DELETE | /api/cart/remove/:pid | JWT  | Remove item        |
| DELETE | /api/cart/clear       | JWT  | Clear cart         |

### Orders
| Method | Endpoint                 | Auth | Description      |
|--------|--------------------------|------|------------------|
| POST   | /api/orders              | JWT  | Create order     |
| GET    | /api/orders/my-orders    | JWT  | User's orders    |
| GET    | /api/orders/:id          | JWT  | Order detail     |
| PUT    | /api/orders/:id/cancel   | JWT  | Cancel order     |

### Wishlist
| Method | Endpoint                    | Auth | Description       |
|--------|-----------------------------|------|-------------------|
| GET    | /api/wishlist               | JWT  | Get wishlist      |
| POST   | /api/wishlist/toggle        | JWT  | Toggle item       |
| DELETE | /api/wishlist/:productId    | JWT  | Remove item       |

### Reviews
| Method | Endpoint                        | Auth   | Description       |
|--------|---------------------------------|--------|-------------------|
| GET    | /api/reviews/product/:productId | Public | Product reviews   |
| POST   | /api/reviews                    | JWT    | Add review        |
| DELETE | /api/reviews/:id                | JWT    | Delete review     |

### Admin
| Method | Endpoint                        | Auth  | Description         |
|--------|---------------------------------|-------|---------------------|
| GET    | /api/admin/dashboard            | Admin | Stats & overview    |
| GET    | /api/admin/revenue-chart        | Admin | Revenue data        |
| GET    | /api/admin/users                | Admin | All users           |
| PUT    | /api/admin/users/:id/status     | Admin | Toggle user active  |
| GET    | /api/admin/orders               | Admin | All orders          |
| PUT    | /api/admin/orders/:id/status    | Admin | Update order status |

## Tech Stack

- **Frontend:** React 18, React Router v6, Axios, React Hot Toast
- **Backend:** Node.js, Express 4, JWT auth, bcryptjs
- **Database:** MongoDB with Mongoose ODM
- **Features:** Cart, Wishlist, Orders, Admin dashboard, Reviews
