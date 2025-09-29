# Mini Financial Trading App

A full-stack demo app for financial product trading, featuring authentication, KYC, product listing, transactions, portfolio dashboard, and watchlist.

## Features
- User registration with KYC (name, email, PAN, ID image upload)
- JWT-based authentication
- Product listing and detail pages (with chart)
- Buy products, virtual wallet (₹100,000 seed)
- Portfolio dashboard (invested, current value, returns)
- Watchlist (add/remove products)

## Tech Stack
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Frontend:** React (CRA), React Router, Recharts

## Setup Instructions

### Backend
1. `cd backend`
2. Install dependencies: `npm install`
3. Set up `.env` (see `config.env`):
   - `MONGO_URI=...`
   - `JWT_SECRET=your_jwt_secret`
   - `JWT_EXPIRES_IN=7d`
   - `PORT=5000`
4. Start server: `npm start`

### Frontend
1. `cd frontend`
2. Install dependencies: `npm install`
3. (Optional) Set `REACT_APP_API_URL` in `.env` if backend is not on localhost:5000
4. Start app: `npm start`

## API Endpoints

### Auth & KYC
- `POST /api/auth/register` — Register user `{ name, email, password, panNumber }`
- `POST /api/auth/login` — Login `{ email, password }`
- `POST /api/auth/kyc` — Complete KYC (JWT, `idImage` as form-data)
- `GET /api/auth/profile` — Get user profile (JWT)

### Products
- `GET /api/products` — List all products
- `GET /api/products/:id` — Get product details

### Transactions
- `POST /api/transactions/buy` — Buy product `{ productId, units }` (JWT)

### Portfolio
- `GET /api/portfolio` — Get user portfolio (JWT)

### Watchlist
- `GET /api/watchlist` — Get user's watchlist (JWT)
- `POST /api/watchlist` — Add product to watchlist `{ productId }` (JWT)
- `DELETE /api/watchlist/:productId` — Remove product from watchlist (JWT)

## Demo Video
- (Add your screen recording walkthrough here)

---

**For more details, see code comments and controllers.**
