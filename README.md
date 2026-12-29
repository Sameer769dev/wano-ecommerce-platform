# WANO — Personal Clothing E-Commerce Platform

A minimalist Direct-to-Consumer (D2C) clothing electronic commerce web application built with **HTML5, CSS3, React (Vite), Node.js (Express), and MongoDB** for the Bachelor of Information Management (BIM) final project at Aarambha College, Tribhuvan University.

## Authors & Supervisor
- **Suprim Deuja** — T.U. Reg. No.: `7-2-1234-112-2023` | Exam Roll No.: `16613/23`
- **Aman Gurung** — T.U. Reg. No.: `7-2-1234-58-2023` | Exam Roll No.: `16555/23`
- **Supervisor:** Prithivi Raj Paneru
- **Institution:** Aarambha College, Faculty of Management, Tribhuvan University, Bharatpur, Chitwan, Nepal

## Live Demo & Repository
- **Source Repository (GitHub):** https://github.com/Sameer769dev/wano-ecommerce-platform
- **Live Storefront (Vercel):** Deploy in one click via [Import to Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FSameer769dev%2Fwano-ecommerce-platform) (`vercel.json` is pre-configured at the repository root)

## Core Features
- **Editorial Minimalist Catalog:** Browse Wano garments with category filters (`All`, `Hoodies`, `Tees`, `Trousers`), size filter (`S`, `M`, `L`, `XL`), live keyword search, and price sorting.
- **Interactive Preview Item Modal:** Inspect garment photography, fabric composition, color swatches, size selector pills, live stock count, and automatic out-of-stock guard (`Add to Cart` disables at zero stock).
- **Registration-Only Customer Workflow (No Login):** Captures Full Name, Email, Phone, City, Shipping Address, and drop alerts with duplicate-email safety—intentionally excluding login and password walls.
- **Shopping Cart Drawer & Order Confirmation:** Quantity controls enforcing variant stock limits, live subtotal in NPR, atomic stock deduction on checkout, and itemized Order Confirmation receipt.
- **Admin Dashboard:** Manage active clothing inventory, add new garments, inspect registered customers, and update order fulfillment statuses (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`).

## Package Structure
```text
├── Report/              # TU BIM project report (.docx and .pdf with Appendix B screenshots)
├── Log_Book/            # 12-week supervisor consultation & progress log (.docx and .pdf)
├── Diagrams/            # Gantt, UML Use Case, Activity, Sequence, and MongoDB ER diagrams
├── Screenshots/         # Captured storefront screenshots embedded in Appendix B
├── Website_Preview/     # Standalone HTML prototype (wano_storefront.html)
└── Website_Source/
    ├── client/          # React + Vite frontend (works standalone on Vercel or with Express API)
    └── server/          # Node.js + Express + MongoDB (Mongoose) REST API
```

## Local Setup

### Frontend Only (Standalone Demo Mode)
```bash
cd Website_Source/client
npm install
npm run dev
```

### Full Stack (React + Node.js + MongoDB)
```bash
# Terminal 1 — Backend API
cd Website_Source/server
cp .env.example .env    # Set MONGODB_URI (local MongoDB or MongoDB Atlas)
npm install
node seed.js
npm start               # Runs at http://localhost:5000

# Terminal 2 — Frontend Storefront
cd Website_Source/client
npm install
npm run dev             # Proxies /api to http://localhost:5000
```
