# 👑 Alsh Designer — Master Full-Stack Architecture & Execution Roadmap
> **Mission:** Transform the static Next.js frontend into an ultra-fast, dynamic, luxury bespoke e-commerce platform with **1-Click OAuth (Google)**, **Neon PostgreSQL (Prisma ORM)**, **Cloudflare R2 Image Storage**, **WhatsApp Lead Engine**, and a dedicated **Admin Dashboard** — optimized for **10K daily visitors at ₹0 hosting/bandwidth cost**.

---

## 🏗️ Master Tech Stack & Cost Architecture

| Layer | Technology | Role | Free Tier / Cost Protection |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **Next.js 16 (App Router)** + React 19 | SSR, Streaming, ISR Pages | Hosted on Vercel / Cloudflare Pages |
| **Authentication** | **NextAuth.js v5 (Auth.js)** | 1-Click Google OAuth + Admin Role Guard | 100% Free & Secure |
| **Database** | **Neon PostgreSQL** | Serverless SQL database | 0.5 GB Free Tier (Millions of records) |
| **ORM / Data Layer** | **Prisma ORM** (`@neondatabase/serverless`) | Type-safe schema, migrations, queries | Open Source |
| **Image Storage** | **Cloudflare R2** | Product photos, banners, lookbooks | **10 GB Storage Free + $0 Egress/Bandwidth** |
| **CDN / Caching** | **Cloudflare Global CDN + Next.js ISR** | Instant asset delivery & Edge caching | Unlimited bandwidth + 0 Neon DB burn |
| **Business Flow** | **WhatsApp Lead Capture** | Order saved in DB -> WhatsApp Concierge | No 2-3% payment gateway commission |

---

## 🔍 Frontend Codebase Current State Audit

Before building the backend, here is the exact audit of what is currently built and what needs to be made dynamic:

1. **Pages Audit:**
   - `app/page.tsx` — Hero banner, Category Grid, Best Sellers, Lookbook, Testimonials (currently pulling from hardcoded `data/catalog.ts`).
   - `app/collections/[slug]/page.tsx` — Product catalog listing with filter drawer (currently filters static array in memory).
   - `app/products/[slug]/page.tsx` — Product detail, image swiper, size selection, WhatsApp order button (reads from static file).
   - `app/checkout/page.tsx` — Checkout billing form (currently generates WhatsApp link client-side; **no order is saved in DB!**).
   - `app/view-cart/page.tsx` & `components/CartDrawer.tsx` — Zustand store in `localStorage`.
   - `app/wishlist/page.tsx` — Static mock array; does not persist across devices.
   - `app/login/page.tsx` & `app/register/page.tsx` — Mock forms with dummy alert messages.
   - `app/invoice/page.tsx` — Static invoice template.

2. **Data Model Gap:**
   - Currently all 30+ bespoke products, prices, images, categories, and reviews live inside `data/catalog.ts` (835 lines of TS).
   - There is no database, no session management, no image upload system, and no admin area.

---

## 🗺️ Step-by-Step Implementation Roadmap (9 Bite-Sized Phases)

To prevent any breaking changes and ensure smooth testing at every milestone, the project is divided into **9 small, manageable phases**:

```
[Phase 1: DB & Prisma] ➔ [Phase 2: R2 Storage] ➔ [Phase 3: Google OAuth]
         │
         ▼
[Phase 4: Dynamic Catalog] ➔ [Phase 5: Search & Filters] ➔ [Phase 6: Wishlist & Sync]
         │
         ▼
[Phase 7: WhatsApp Lead Engine] ➔ [Phase 8: Admin Dashboard] ➔ [Phase 9: Deploy & ISR]
```

---

### 🔹 PHASE 1: Neon Database & Prisma ORM Setup (Foundation)
**Goal:** Create the database, define schemas, and migrate existing static products into PostgreSQL so nothing is lost.

* **Step 1.1 — Neon Project Creation:**
  - Create free serverless PostgreSQL instance on [Neon.tech](https://neon.tech).
  - Copy pooled connection string (`DATABASE_URL`).
* **Step 1.2 — Prisma Installation & Config:**
  - Install dependencies:
    ```bash
    npm install prisma @prisma/client @neondatabase/serverless
    npx prisma init
    ```
  - Configure `prisma/schema.prisma` with Neon serverless driver.
* **Step 1.3 — Define Data Models:**
  - `User` & `Account` (for Google OAuth & Role `USER` | `ADMIN`).
  - `Category` (`id`, `name`, `slug`, `subtitle`, `bannerImg`).
  - `Product` (`id`, `title`, `slug`, `price`, `originalPrice`, `images[]`, `sizes[]`, `colors[]`, `badge`, `shortDesc`, `description`, `materials[]`, `craftsmanship[]`, `inStock`, `isFeatured`, `categoryId`).
  - `Order` (`id`, `orderNumber`, `customerName`, `customerEmail`, `customerPhone`, `address`, `city`, `totalAmount`, `status`, `notes`, `createdAt`).
  - `OrderItem` (`id`, `orderId`, `productId`, `title`, `size`, `color`, `price`, `quantity`, `image`).
  - `Wishlist` (`id`, `userId`, `productId`, `createdAt`).
* **Step 1.4 — Database Migration:**
  - Run `npx prisma db push` to generate tables in Neon.
* **Step 1.5 — Automated Data Seeding:**
  - Write a seed script (`prisma/seed.ts`) that reads all products from existing `data/catalog.ts` and inserts them into Neon Postgres.
  - **Milestone Check:** Verify all products appear in Neon SQL console.

---

### 🔹 PHASE 2: Cloudflare R2 Image Storage & Upload Pipeline
**Goal:** Store all future product photos in Cloudflare R2 with $0 bandwidth fees.

* **Step 2.1 — Cloudflare R2 Bucket:**
  - Create an R2 bucket (e.g., `alsh-designer-media`) on Cloudflare Dashboard.
  - Generate S3-compatible API credentials (`Access Key ID`, `Secret Access Key`, `Endpoint URL`).
  - Enable Public Development URL or connect a custom subdomain (e.g., `cdn.alshdesigner.com`).
* **Step 2.2 — Server-Side S3 SDK Setup:**
  - Install `@aws-sdk/client-s3` and create `/lib/r2.ts`.
* **Step 2.3 — Presigned Upload API Route:**
  - Create `/app/api/upload/route.ts` to securely generate signed upload URLs for the Admin dashboard.
* **Step 2.4 — Client-Side Image Compression:**
  - Add a lightweight client-side compressor that converts raw camera photos (5MB+) into crisp WebP format (150-300KB) before uploading to R2.
  - **Milestone Check:** Upload a test image from Next.js, verify it appears in R2 and loads instantly via Cloudflare CDN.

---

### 🔹 PHASE 3: 1-Click Google OAuth & User Management
**Goal:** Replace dummy login forms with secure, 1-click Google sign-in and prepare role-based permissions (`USER` vs `ADMIN`).

* **Step 3.1 — Google Cloud Console Credentials:**
  - Setup OAuth 2.0 Client ID in Google Developer Console.
  - Add Authorized Redirect URIs: `http://localhost:3000/api/auth/callback/google` and production domain.
* **Step 3.2 — Auth.js (NextAuth v5) Configuration:**
  - Install `next-auth@beta` and `@auth/prisma-adapter`.
  - Create `auth.ts` configuring Google Provider and Prisma Adapter so users are saved in Neon DB upon login.
  - Setup `/app/api/auth/[...nextauth]/route.ts`.
* **Step 3.3 — Role-Based Access Configuration:**
  - Configure session callback to expose `role: "USER" | "ADMIN"` inside `session.user`.
  - Designate the owner's email (e.g., `salim@...`) as `ADMIN` in the database.
* **Step 3.4 — Connect Frontend UI:**
  - Update `app/login/page.tsx` and `app/register/page.tsx` with a luxurious **"Continue with Google"** button.
  - Update `components/Header.tsx`:
    - If logged in: Show customer name / avatar dropdown with "My Profile", "Wishlist", "My Orders", and "Admin Dashboard" (if admin).
    - If logged out: Direct to 1-click login.
  - **Milestone Check:** Log in via Google, verify user record created in Neon `User` table with active session.

---

### 🔹 PHASE 4: Dynamic Catalog & Next.js ISR Caching (Zero-DB-Burn)
**Goal:** Connect Homepage, Category listing, and Product details to Neon DB while protecting free compute hours via ISR.

* **Step 4.1 — Query Helper Layer:**
  - Create `/lib/db/products.ts` with cached queries:
    - `getProducts({ category, sort, page })`
    - `getProductBySlug(slug)`
    - `getFeaturedProducts()`
    - `getCategories()`
* **Step 4.2 — Implement ISR (Incremental Static Regeneration):**
  - Add `export const revalidate = 3600;` (1 hour) on catalog and product pages.
  - *Why this matters:* 10,000 visitors will read cached HTML from Cloudflare Edge without querying Neon DB each time!
* **Step 4.3 — Connect `app/page.tsx`:**
  - Fetch live categories and best-sellers from DB.
* **Step 4.4 — Connect `app/collections/[slug]/page.tsx`:**
  - Make collection pages dynamic based on database category slug.
* **Step 4.5 — Connect `app/products/[slug]/page.tsx`:**
  - Render live photos from R2, real prices, dynamic sizes, and related pieces.
  - **Milestone Check:** Change a product price in DB, rebuild/revalidate, confirm website reflects change seamlessly.

---

### 🔹 PHASE 5: Dynamic Filtering, Sorting & Search
**Goal:** Empower users to filter by price range, sizes, colors, and search live from database.

* **Step 5.1 — URL Query Params Integration:**
  - Modern Next.js pattern: Sync filters with URL query strings (`?minPrice=15000&size=40&sort=price_asc`).
* **Step 5.2 — Connect `FilterShopDrawer.tsx`:**
  - Wire price slider, category checkboxes, size chips, and sort dropdown to URL state.
* **Step 5.3 — Dynamic Header Search:**
  - Connect the search input in `components/Header.tsx` to a debounced API query (`/api/search?q=sherwani`) returning matching title, category, and thumbnail.
  - **Milestone Check:** Filter by "Size: 42" and "Price < ₹40,000" and confirm exact matching products display.

---

### 🔹 PHASE 6: Cloud Wishlist & User Profile Sync
**Goal:** Allow customers to save their favorite groom pieces across devices.

* **Step 6.1 — Hybrid Wishlist Store:**
  - If guest: Save wishlist in `localStorage` (current behavior).
  - If logged in with Google: Sync with Neon `Wishlist` table via Server Action.
* **Step 6.2 — Connect `app/wishlist/page.tsx`:**
  - Fetch items from DB when logged in.
  - Quick-Add modal and Remove actions sync directly to user's cloud account.
* **Step 6.3 — Customer Account Page (`app/account/page.tsx`):**
  - User details (Google profile image, email, phone).
  - Saved measurement notes (e.g. Chest: 40, Height: 5'11").
  - Past WhatsApp inquiries history with status tracker.
  - **Milestone Check:** Add item to wishlist on phone, log in on desktop with Google, verify item appears immediately.

---

### 🔹 PHASE 7: The WhatsApp Lead Capture & Order Pipeline
**Goal:** Save complete order and customer contact details in DB *before* redirecting to WhatsApp. Zero lost leads!

* **Step 7.1 — Order Placement Server Action (`createWhatsAppOrder`):**
  - Input: Customer Name, Phone, Address, City, Items (with selected size/color), Total Amount, Custom Notes.
  - Generates unique luxury order code: `#ALSH-2026-XXXX`.
  - Saves in Neon DB with status `PENDING_WHATSAPP`.
* **Step 7.2 — Pre-Formatted WhatsApp Message Generator:**
  - Generates WhatsApp link containing Order ID, items, and customer info.
* **Step 7.3 — Update `/checkout` & `CartDrawer`:**
  - When user clicks **"Proceed via WhatsApp"**:
    1. Show loading state.
    2. Execute Server Action (`createWhatsAppOrder`).
    3. Open WhatsApp link in new tab.
    4. Redirect user to `/order-success/[orderId]`.
* **Step 7.4 — Order Success & Dynamic Invoice:**
  - Create `/app/order-success/[orderId]/page.tsx` showing confirmed order details.
  - Connect `/app/invoice/page.tsx` to render dynamic printable invoice using the Order ID.
  - **Milestone Check:** Place an order on checkout; verify record is stored in Neon `Order` table even if customer closes WhatsApp window!

---

### 🔹 PHASE 8: Luxury Admin Dashboard (`/admin`)
**Goal:** Full control room for the atelier owner to manage products, photos, orders, and customer inquiries without writing code.

* **Step 8.1 — Protected Admin Route Guard:**
  - Next.js Middleware checks `session?.user?.role === 'ADMIN'`.
  - Non-admins are redirected to `/`.
* **Step 8.2 — Admin Layout & Navigation:**
  - Create `/app/admin/layout.tsx` with high-end dark/gold aesthetic matching the brand.
  - Navigation: Dashboard Overview, Products, Orders & Leads, Categories, Settings.
* **Step 8.3 — Product Management Module (`/app/admin/products`):**
  - Table of all products with search, category filter, in-stock toggle.
  - **Add New Product Form:**
    - Title, Slug, Category, Price, Sale Price.
    - Cloudflare R2 Drag-and-Drop multi-image upload with thumbnail preview.
    - Size selection chips (36, 38, 40, 42, 44, 46, Bespoke).
    - Rich text description and materials list.
  - **Edit & Delete Product** actions with instant cache revalidation (`revalidatePath`).
* **Step 8.4 — WhatsApp Orders & Leads Tracker (`/app/admin/orders`):**
  - Live table of all incoming WhatsApp orders.
  - Customer name, phone number (with 1-click "Chat on WhatsApp" button).
  - Status dropdown:
    `PENDING_WHATSAPP` ➔ `CONTACTED` ➔ `MEASUREMENTS_RECEIVED` ➔ `IN_STITCHING` ➔ `DISPATCHED` ➔ `DELIVERED`.
  - Order details modal showing chosen sizes and custom notes.
* **Step 8.5 — Analytics Overview (`/app/admin`):**
  - Total Inquiries count, monthly lead valuation, most popular category.
  - **Milestone Check:** Add a new Sherwani from the Admin Dashboard; verify it immediately appears on the live store with photos served from R2.

---

### 🔹 PHASE 9: Security, Optimization & Cloudflare Production Deployment
**Goal:** Launch to production, setup custom domain, enable SSL, and guarantee sub-second performance.

* **Step 9.1 — Security & Environment Config:**
  - Setup `.env.production` with secure `NEXTAUTH_SECRET`, `DATABASE_URL`, `R2_CREDENTIALS`.
* **Step 9.2 — Image Domain Configuration:**
  - Configure `next.config.ts` to allow fast WebP image optimization from the Cloudflare R2 bucket domain.
* **Step 9.3 — Production Deployment:**
  - Deploy to Vercel (Hobby Free) or Cloudflare Pages.
  - Connect custom domain (e.g., `alshdesigner.com`).
* **Step 9.4 — Lighthouse & Performance Audit:**
  - Verify 90+ Mobile Performance score, Core Web Vitals, and seamless WhatsApp transitions.

---

## 📅 Suggested Execution Schedule

| Phase | Description | Complexity | Suggested Timeline |
| :--- | :--- | :--- | :--- |
| **Phase 1** | Neon PostgreSQL + Prisma Schema + Catalog Data Seed | Medium | Day 1 - 2 |
| **Phase 2** | Cloudflare R2 Bucket & Upload Endpoint | Low - Medium | Day 3 |
| **Phase 3** | Google 1-Click OAuth + User Role (`ADMIN`) | Low - Medium | Day 4 - 5 |
| **Phase 4** | Dynamic Products & Catalog with ISR Caching | Medium | Day 6 - 7 |
| **Phase 5** | Dynamic Search, Filter Drawer & Sorting | Medium | Day 8 |
| **Phase 6** | Wishlist Sync & Customer Account Page | Low | Day 9 |
| **Phase 7** | WhatsApp Lead Capture Engine & Dynamic Invoice | Medium | Day 10 - 11 |
| **Phase 8** | Complete Admin Dashboard (`/admin`) CRUD | High | Day 12 - 15 |
| **Phase 9** | Deployment, Cloudflare Setup & Testing | Low | Day 16 |

---

## 🚀 Ready to Begin?
When you are ready, we will start with **Phase 1: Neon Database & Prisma Setup** without touching or breaking any of your existing frontend UI!
