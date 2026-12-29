# Wano — Personal Clothing E-Commerce Platform (HTML, React, CSS, Node.js, MongoDB)

Prepared by **Suprim Deuja** (T.U. Reg. No. 7-2-1234-112-2023, Roll 16613/23) and **Aman Gurung** (T.U. Reg. No. 7-2-1234-58-2023, Roll 16555/23).

## Features
- **Catalog & Filtering:** Browse Wano garments by category, size, search query, and price.
- **Interactive Preview Item Modal:** Inspect multi-angle photos, fabric specs, color swatches, sizes (S/M/L/XL), and live stock status.
- **Customer Registration Only (No Login):** Captures customer name, email, phone, shipping address, and drop alerts without passwords or login walls.
- **Cart & Order Submission:** Atomic MongoDB `$inc` stock updates and instant Order Confirmation reference.
- **Admin Dashboard:** Manage products/inventory, inspect registered customers, and update order statuses.

## Quick Setup
### 1. Backend (Node.js + Express + MongoDB)
```bash
cd server
cp .env.example .env   # Set MONGODB_URI (local or MongoDB Atlas)
npm install
node seed.js           # Seed initial Wano clothing catalog
npm start              # Runs API at http://localhost:5000
```

### 2. Frontend (HTML + React + CSS via Vite)
```bash
cd client
npm install
npm run dev            # Runs React storefront at http://localhost:5173
```
