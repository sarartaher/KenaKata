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
## AI Integration (Google Gemini via Express `modules/ai`)
All Gemini API calls run strictly on the Express backend (`GEMINI_API_KEY` is only stored in the server `.env`, never on the client):
1. **AI Harvest Assistant (`/ai-assistant` & floating button)** — Reachable directly from the **Navbar (`AI Assistant`)** and the **Buyer Dashboard sidebar**. Calls `POST /api/ai/assistant`, which queries live open harvest batches and active crops from MongoDB and sends them with a KrishiHaat-specific system instruction so the assistant recommends real batches, BDT/kg prices, districts, and harvest dates. Includes loading indicators and friendly error handling (including free-tier 429 rate limits).
2. **AI Storage & Recipe Tips (`/batches/[id]`)** — On every Batch Details page, buyers can click **Get Tips** (`POST /api/ai/crop-tips`) to receive crop-specific storage, ripening, and Bangladeshi recipe ideas grounded in the batch's crop and district.
3. **AI Batch Description Writer (`/dashboard/operator/add-batch`)** — Verified operators can click **Write with AI** (`POST /api/ai/describe-batch`) to draft a concise, factual harvest description from the selected crop, district, and notes.
- **Light / Dark Mode**, Framer Motion animations, Sonner toast notifications, custom Loading & 404 pages.

## Test Accounts
- **Admin:** `saifurtahersarar7@gmail.com` / `Admin.krishi`
- **Verified Operator:** `alimran2k2@gmail.com` / `01723549522Imran`
- **Buyer (User):** `mirzaanik927@gmail.com` / `01778899809Anik`

## Main Packages Used
`next`, `react`, `better-auth`, `mongodb`, `tailwindcss`, `framer-motion`, `recharts`, `sonner`, `lucide-react`

## Local Setup
```bash
npm install
npm run dev
```
