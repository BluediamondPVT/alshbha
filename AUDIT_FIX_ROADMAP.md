# Alsh Designer — Deep Audit Fix & Perfection Roadmap

> **Workflow Rules (MUST FOLLOW):**
> 1. **Read this file first** before starting any task so exact scope, files, and acceptance criteria are clear.
> 2. **One task at a time:** Execute only the next pending (`[ ]`) task in order.
> 3. **Update & Stop:** After completing a task, mark it `[x]` in this file, summarize what changed + verification results, and **STOP**. Wait for the user to say **`go`** before starting the next task.

---

## Phase 1: Security & Secrets Hardening

- [x] **Task 1.1 — Clean up plain-text credentials (`cre.txt`) & `.gitignore`**
  - **Files:** `cre.txt`, `.gitignore`
  - **Goal:** Verify `.env.local` has all required environment variables, remove `cre.txt` (or add `cre.txt` to `.gitignore` if user wants to keep it locally, though removing it is safest), and confirm no secrets are left in tracked files.
  - **Done when:** `cre.txt` is removed/ignored and `.env.local` is confirmed ignored by `.gitignore`.

- [x] **Task 1.2 — Harden Upload API Presigned URL validation**
  - **Files:** `app/api/upload/route.ts`
  - **Goal:** In the JSON presigned-URL branch, validate `fileType` against `allowedTypes` and sanitize/whitelist `folder` (e.g., `products`, `categories`, `reels`, `popup`) so arbitrary R2 paths or file types cannot be signed.
  - **Done when:** Invalid `fileType` or `folder` returns `400`, valid requests work as before.

- [x] **Task 1.3 — Server-side Order Total & Coupon Validation**
  - **Files:** `lib/coupons.ts` (new shared helper), `lib/cartStore.ts`, `app/api/orders/route.ts`
  - **Goal:** Move `ATELIER_COUPONS` to a shared `lib/coupons.ts`. In `POST /api/orders`, look up product prices from Neon DB for all valid `productId`s, recalculate subtotal + apply validated coupon discount server-side, and ignore tampered client `totalAmount`.
  - **Done when:** Order totals are computed and verified on the server before saving to Prisma.

- [x] **Task 1.4 — Secure Public Order Lookup (`GET /api/orders`)**
  - **Files:** `app/api/orders/route.ts`, `app/(store)/track-order/page.tsx`
  - **Goal:** Require at least 10 digits for `?phone=` lookup (reject short strings like `?phone=9`), add `take` limit (e.g., `20`), and omit/mask sensitive PII (`customerEmail`, `address`, `notes`) for unauthenticated tracking responses while keeping full data for logged-in order owners/admins.
  - **Done when:** Unauthenticated `/track-order` still works cleanly without exposing full customer PII, and short phone queries return `400`.

---

## Phase 2: Storefront Cleanup & Template Leftovers

- [x] **Task 2.1 — Remove Pre-populated Default Cart Item**
  - **Files:** `lib/cartStore.ts`
  - **Goal:** Remove the hardcoded `"Royal Embroidered 3-Piece Tuxedo Suit"` from initial `items` so new visitors start with an empty cart `[]`.
  - **Done when:** Fresh browser session / cleared `localStorage` starts with `0` items in cart.

- [x] **Task 2.2 — Replace Lorem Ipsum on FAQ Page**
  - **Files:** `app/(store)/faq/page.tsx`
  - **Goal:** Replace `"FAQ 01"` title, tea-brewing copy, and `"Pellentesque habitant..."` Lorem Ipsum with authentic Alsh Designer bespoke menswear FAQs (sizing, custom tailoring, delivery timelines, care, WhatsApp concierge).
  - **Done when:** Zero Lorem Ipsum or template text remains on `/faq`.

- [x] **Task 2.3 — Clean Up Header Announcements, Social Links & Nav**
  - **Files:** `components/Header.tsx`
  - **Goal:** Replace `"Spring Fashion Sale"` / `"Summer sale discount off 70%"` demo announcements with luxury Alsh Designer messages, remove generic `facebook.com` / `twitter.com` / `tiktok.com` / `pinterest.com` links, and rename/adjust the `"Sell"` nav item to match the brand (e.g., `"Royal Sale"` or `"Festive Edit"`).
  - **Done when:** Header reflects 100% Alsh Designer branding with zero demo text.

- [x] **Task 2.4 — Clean Up Store, Contact & Delivery Pages**
  - **Files:** `app/(store)/our-store/page.tsx`, `app/(store)/contact/page.tsx`, `app/(store)/delivery-return/page.tsx`
  - **Goal:** Replace placeholder `+91 98765 43210` and `facebook.com` links with centralized `WHATSAPP_PHONE` / real contact details, and wire `/contact` form submission to also save a lead in `VipLead` (via `/api/popup/lead` or `/api/contact`) before opening WhatsApp.
  - **Done when:** All contact numbers/links are centralized and `/contact` persists leads.

- [x] **Task 2.5 — Clean Up Invoice Mock Fallback & Login Recovery Stub**
  - **Files:** `app/(store)/invoice/page.tsx`, `app/(store)/login/page.tsx`
  - **Goal:** Remove hardcoded mock invoice data (`#ALSH-2026-0841`, `Vikramaditya Singhania`) from `/invoice` and show a clean "Order not found / Enter Order ID" state instead. Replace the stubbed `handleRecover` on `/login` with a clear Google Sign-In / WhatsApp Concierge account recovery prompt.
  - **Done when:** No fake customer data appears on `/invoice` and `/login` recovery no longer pretends to send an email.

---

## Phase 3: Database Performance, Indexes & Auth Optimization

- [x] **Task 3.1 — Remove Unnecessary DB Write in `auth.ts` JWT Callback**
  - **Files:** `auth.ts`
  - **Goal:** Only execute `prisma.user.update` for `ADMIN` role sync when `user` is present (initial sign-in) and `user.role !== "ADMIN"`, instead of running a DB write on every `jwt` callback invocation.
  - **Done when:** Normal authenticated admin requests no longer trigger `prisma.user.update` in `jwt`.

- [x] **Task 3.2 — Add Missing Database Indexes in `prisma/schema.prisma`**
  - **Files:** `prisma/schema.prisma`
  - **Goal:** Add `@@index` on `Order.createdAt`, `Order.customerPhone`, `Product.createdAt`, `Product.price`, and `Product.originalPrice`, then run `npx prisma generate` (and `npx prisma db push` if DB is reachable).
  - **Done when:** Schema validates cleanly and Prisma client is regenerated.

- [x] **Task 3.3 — Add Pagination (`take`/`skip`) & Type Guards to APIs**
  - **Files:** `lib/catalog.ts`, `app/api/admin/products/route.ts`, `app/api/admin/orders/route.ts`, `app/api/admin/leads/route.ts`, `app/api/admin/categories/route.ts`, `app/api/admin/reels/route.ts`
  - **Goal:** Add bounded `take`/`skip` support (with sensible defaults) to `findMany` queries, add `typeof === "string"` guards before `.trim()` in `PATCH` handlers, and return `404` instead of `500` when updating/deleting non-existent IDs.
  - **Done when:** All list endpoints are bounded and `PATCH`/`DELETE` handlers safely validate inputs and existence.

---

## Phase 4: Next.js ISR Caching & Search Optimization

- [x] **Task 4.1 — Switch Storefront Pages from `force-dynamic` to ISR**
  - **Files:** `app/(store)/page.tsx`, `app/(store)/collections/[slug]/page.tsx`, `app/(store)/products/[slug]/page.tsx`, `app/api/admin/reels/route.ts`, `app/api/admin/reels/[id]/route.ts`
  - **Goal:** Replace `export const dynamic = "force-dynamic"` with `export const revalidate = 3600;` on storefront pages so Edge/ISR caching works and `revalidatePath()` in admin routes actually takes effect. Add `revalidatePath("/")` to admin reels `POST`/`PUT`/`DELETE`.
  - **Done when:** Storefront pages use ISR caching and admin edits trigger instant revalidation.

- [x] **Task 4.2 — Optimize `Header.tsx` Search & Categories Fetching**
  - **Files:** `components/Header.tsx`, `app/api/products/route.ts`
  - **Goal:** Stop fetching the entire `/api/products` list on every page mount in `Header.tsx`. Instead, query `/api/products?search=...&limit=8` with a 300ms debounce only when the user types in search, and avoid redundant category fetches.
  - **Done when:** Navigating storefront pages no longer downloads the full product catalog JSON on mount.

- [x] **Task 4.3 — Fix `NewsletterPopup.tsx` Timer Cleanup**
  - **Files:** `components/NewsletterPopup.tsx`
  - **Goal:** Track the `setTimeout` ID in the `useEffect` scope (with an `isMounted` flag) so navigating away before `/api/popup` resolves properly cancels the popup timer.
  - **Done when:** Unmounting `NewsletterPopup` before fetch/timer completion cannot trigger state updates or open the modal late.

---

## Phase 5: Media, `public/` Cleanup & Image Optimization

- [x] **Task 5.1 — Remove Unused Template Assets in `public/`**
  - **Files:** `public/images/**`, `public/css/**`
  - **Goal:** Audit references across `app/` and `components/` and safely delete unreferenced template videos/HTML/images (e.g., `electric-bike.mp4`, `dance-bag_3d.html`, `cosmetic*.mp4`, `video-camp-and-hike.mp4`, `*.bak`, unused CSS files) to drastically reduce deployment size.
  - **Done when:** Zero broken image/CSS references in the app and `public/` bloat is removed.

- [x] **Task 5.2 — Migrate Storefront Cards & Galleries to `next/image`**
  - **Files:** `components/home/BestSellerGrid.tsx`, `components/home/CategoryGrid.tsx`, `components/collection/ProductGrid.tsx`, `components/product/ProductGallery.tsx`
  - **Goal:** Replace raw `<img>` tags on core storefront product/category views with `next/image` (`sizes`, `priority` on LCP images, `fill` or explicit dimensions) so images serve resized WebP/AVIF automatically.
  - **Done when:** Core storefront product/category images use `next/image` without layout shift.

- [x] **Task 5.3 — Pause `RoyalCursor.tsx` Animation Loop When Idle**
  - **Files:** `components/RoyalCursor.tsx`
  - **Goal:** Stop running `requestAnimationFrame` continuously when the mouse is stationary; wake the loop on `mousemove` and pause once the cursor/tail settles.
  - **Done when:** Zero idle `rAF` CPU usage on desktop when mouse is not moving.

---

## Phase 6: Final Polish & Verification

- [x] **Task 6.1 — Sync Wishlist with Neon DB for Logged-In Users**
  - **Files:** `app/api/wishlist/route.ts` (new), `lib/wishlistStore.ts`, `app/(store)/wishlist/page.tsx`
  - **Goal:** Keep `localStorage` for guest users, and sync wishlist items with the `Wishlist` table in Neon PostgreSQL when a user is signed in.
  - **Done when:** Logged-in users' wishlist persists across devices.

- [x] **Task 6.2 — Full Lint, Typecheck & Production Build Verification**
  - **Files:** Entire workspace
  - **Goal:** Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`, fix any remaining errors/warnings, and verify all phases are `[x]`.
  - **Done when:** Typecheck and production build pass cleanly.
