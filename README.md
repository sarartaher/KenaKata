# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform (Client)

**Live URL:** https://kenakata-seven.vercel.app  
**Backend API:** https://kenakatabackend.vercel.app

## Purpose
KrishiHaat connects verified Bangladeshi farmer cooperatives (Operators) directly with buyers for seasonal harvest pre-orders in BDT — eliminating middlemen, protecting buyers from overselling, and giving farmers fair demand visibility before harvest.

## Key Features
- **Role-Based Access (User / Operator / Admin)** powered by BetterAuth (MongoDB adapter + JWT/JWKS) with 64-district registration and optional Google Sign-In.
- **Harvest Batch Browsing (`/batches`)**: Server-side search, crop category filter, district filter, sorting (price & harvest date), and 9-per-page pagination synced in URL query params.
- **Pre-Order & SSLCommerz Checkout (`/batches/[id]`)**: Live BDT price calculation, server-verified total amount, SSLCommerz sandbox payment flow, and atomic overselling prevention.
- **Role Dashboards (`/dashboard/*`)**:
  - **Buyer**: Overview stats, filterable My Orders, Payment History.
  - **Operator**: Verification banner, Aggregation stats, Add Batch (with AI description writer + ImgBB upload), My Batches (edit, status transitions `open -> dispatched -> delivered` or `cancelled`, buyer list).
  - **Admin**: Aggregation analytics + Recharts revenue-by-crop chart, Crops CRUD, User & Operator verification, All Batches, Transactions.
- **AI Features (Google Gemini via Express `/api/ai/*`)**:
  - **Harvest Assistant Chatbot**: Recommends real open batches from MongoDB with live prices, districts, and harvest dates.
  - **AI Batch Description Writer**: Helps verified operators write clear harvest descriptions on the Add Batch page.
- **Light / Dark Mode**, Framer Motion animations, Sonner toast notifications, custom Loading & 404 pages.

## Test Accounts
*(Register these or promote an admin in MongoDB `mpp` -> `user` collection by setting `role: "admin"`)*
- **Admin:** *(add your admin email & password before submission)*
- **Verified Operator:** *(register as Operator, then verify from Admin Dashboard)*
- **Buyer (User):** *(register as Buyer)*

## Main Packages Used
`next`, `react`, `better-auth`, `mongodb`, `tailwindcss`, `framer-motion`, `recharts`, `sonner`, `lucide-react`

## Local Setup
```bash
npm install
npm run dev
```
