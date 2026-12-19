# 🏛️ Alsh Designer Atelier — Phased Implementation Roadmap

Har phase ko ek-ek karke complete kiya jayega. Har phase ke baad execution rukega taaki aap live test kar sakein. Jab aap **"Next"** bologe, tabhi agle phase pe kaam start hoga.

---

## ✅ Phase 1: Security Fix & Business Configuration (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Upload API Security Lock:** `app/api/upload/route.ts` me strict NextAuth admin verification laga di gayi hai. Ab bina admin login ke koi bhi Cloudflare R2 bucket me direct file upload ya presigned URL generate nahi kar sakta.
  2. **Centralized WhatsApp Business Number:** Poori website pe hardcoded number hata kar `lib/cartStore.ts` me centralized `WHATSAPP_PHONE` connect kar diya gaya hai (jo `process.env.NEXT_PUBLIC_WHATSAPP_PHONE` se direct read karta hai). Cart, Checkout, Contact page, Our Store page, Heritage section, aur Hero section sab ek sath sync ho gaye.
* **Review Point:** Admin file upload working + Storefront WhatsApp links centralized.

---

## ✅ Phase 2: Dynamic Homepage Categories & Navigation Sync (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Public Categories Endpoint (`app/api/categories/route.ts`):** Storefront components ke liye public API banayi jo Neon DB se real categories, banner images aur live product counts return karti hai.
  2. **Homepage Category Grid (`CategoryGrid.tsx` & `page.tsx`):** Hardcoded static array hata diya gaya hai. Ab homepage slider Neon PostgreSQL se dynamic categories, unke actual banner images aur live catalog piece counts render karta hai.
  3. **Header & Mobile Nav Navigation (`Header.tsx`, `MobileNav.tsx`):** "Mens Wear" dropdown ko dynamic banaya gaya hai. Admin panel me category add ya edit karne par wo turant header navigation me automatically sync ho jayegi.
* **Review Point:** Homepage "Shop by Categories" slider + Header/Mobile Nav "Mens Wear" dropdown verified.

---

## ✅ Phase 3: Real Customer Wishlist Persistence (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Centralized Wishlist Store (`lib/wishlistStore.ts`):** Zustand persistent store (`alsh_royal_wishlist` in LocalStorage) create kiya gaya, jisme live `addItem`, `removeItem`, `toggleItem`, `isInWishlist`, `clearWishlist` aur `getWishlistCount` methods hain.
  2. **Header & Mobile Toolbar Dynamic Sync (`ClientShell.tsx`, `Header.tsx`, `ToolbarBottom.tsx`):** Hardcoded dummy counts ko hata kar live dynamic wishlist count badge connect kiya.
  3. **Interactive Heart Buttons (`ProductDetailClientView.tsx`, `ProductGrid.tsx`, `QuickAddModal.tsx`):** Product detail page, collection grid/list views, aur Quick View modal ke heart buttons ko live toggle se link kar diya gaya hai (red filled heart with active state).
  4. **Dynamic Wishlist Page (`app/(store)/wishlist/page.tsx`):** Dummy 4-product fetch ko poori tarah hata kar real customer saved items, empty state with collection shortcuts, "Quick Order • Sizing" modal, individual delete, aur "Clear All" features activate kar diye gaye hain.
* **Review Point:** Kisi bhi product ya collection card par Heart dabayein, header aur bottom bar me count turant badhega, aur `/wishlist` page pe wo product persist rahega.

---

## ⏭️ Phase 4: Bespoke Measurements Feature (Removed per User Request)
* **Status:** Removed & Cleaned Up
* **What was done:**
  1. **Account Page Simplification (`app/(store)/account/page.tsx`):** User request ke anusar Bespoke Measurements tab, measurement form, dummy inputs aur state ko poori tarah remove kar diya gaya hai.
  2. **Streamlined Account UI:** Account dashboard ko clean 2-tab view ("Atelier Overview" & "My Orders & Inquiries") me convert kiya gaya hai, aur Overview me direct Orders tracker card connect kar diya gaya hai.
  3. **WhatsApp Link Centralization:** Concierge support card me WhatsApp link ko centralized `WHATSAPP_PHONE` se link kiya gaya.
* **Review Point:** `/account` page check karein — Bespoke measurements tab poori tarah remove ho chuka hai aur clean luxury dashboard display ho raha hai.

---

## ✅ Phase 5: Image Performance & Media Polish (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Hero LCP & Above-The-Fold Priority (`CoutureHero.tsx`, `ProductGallery.tsx`):** Hero Tuxedo cut image aur product main gallery image ko `fetchPriority="high"`, `loading="eager"`, aur `decoding="sync"` attributes ke sath optimize kiya gaya taaki LCP time minimize ho.
  2. **Comprehensive Lazy Loading & Async Decoding:** Storefront ke heavy lookbook banners (`LookbookSection.tsx`), category sliders (`CategoryGrid.tsx`), countdown offers (`CountdownBanner.tsx`, `ShopCollectionBanner.tsx`), best seller grid (`BestSellerGrid.tsx`), collection grid & list cards (`ProductGrid.tsx`), aur secondary product detail gallery images me `loading="lazy"` aur `decoding="async"` activate kiya.
  3. **ShopGram 9:16 Video Preloading Optimization (`ShopGram.tsx`):** `IntersectionObserver` integrate kiya gaya taaki reels ke videos tabhi metadata preload karein jab wo screen ke pass aate hain (`preload="none"` by default). Sath hi mobile me screen se bahar scroll hone par active video automatically pause ho jata hai taaki battery aur network data bache aur 60fps playback mile.
  4. **Homepage Best Sellers Wishlist Integration (`BestSellerGrid.tsx`):** Best sellers card par bhi live wishlist toggle activate kiya gaya taaki customer homepage se direct heart button press karke piece save kar sakein.
* **Review Point:** Website ka initial page load lightweight aur responsive hai, reels smooth chalte hain bina buffering ke, aur images asynchronous background me decode hoti hain.

---

## ✅ Phase 6: Dynamic Collection Filter Drawer (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Dynamic Categories Fetching (`FilterShopDrawer.tsx`):** Drawer ke andar hardcoded categories hata kar `/api/categories` se live Neon DB categories with live product count badges connect kiye.
  2. **Dynamic Sizes & Fit:** Collection catalog se unique sizes (38, 40, 42, 44, S, M, L) dynamically calculate hoke count ke sath display hoti hain aur instant filter karti hain.
  3. **Live Availability & Edition:** In-stock vs Made-to-order counts and Signature Best Sellers vs Classic Royal Atelier filters activate kiye.
  4. **Budget Presets & Active Filters:** Price slider ke sath Under ₹25k aur Under ₹45k quick chips and dismissible active filter pills bar add kiya.
* **Review Point:** `/collections/mens-wear` page par Filter button dabakar category, size aur price slider test karein.

---

## ✅ Phase 7: Footer Brand & Product Inquiry WhatsApp Concierge (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Footer Branding & Real Contact Details (`Footer.tsx`):** Purana demo New York address aur dummy email hata kar real Mumbai Flagship Atelier (`MG Road, Kala Ghoda, Mumbai 400001`), official concierge email (`bespoke@alshdesigner.com`), aur centralized `WHATSAPP_PHONE` live link connect kiya.
  2. **Track Orders Quick Link:** Footer me "Track My Orders" link add kiya jo customer ko direct `/account` order tracker par le jata hai.
  3. **Product Page "Ask a Question" Live Inquiry (`ProductModals.tsx`):** Dummy `alert()` hata kar live WhatsApp Concierge link integrate kiya. Customer apna Name, WhatsApp number aur inquiry message daalkar jaise hi submit karta hai, product details aur customer query prefilled hoke seedha WhatsApp par Master Tailor ke paas chali jaati hai.
* **Review Point:** Homepage footer contact info check karein, aur kisi bhi product page par "Ask a question" modal test karein.

---

## ✅ Phase 8: Public Bespoke Order Tracker (`/track-order`) (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Dedicated Luxury Tracking Page (`app/(store)/track-order/page.tsx`):** Guest ya registered koi bhi customer bina Google sign in kiye apna **Order Number** (jaise `ALSH-2026-XXXX`) ya **WhatsApp Mobile Number** enter karke order search kar sakta hai.
  2. **5-Stage Royal Milestone Timeline:** Interactive tailoring progress visualizer (Order Placed &rarr; Stylist Assigned &rarr; Fittings Confirmed &rarr; In Hand-Stitching &rarr; Dispatched &rarr; Delivered).
  3. **Ordered Items & Direct Actions:** Piece photos, sizes, quantities, and pricing details display hoti hain, sath me 1-click **"Connect with Stylist on WhatsApp"** aur **"View & Print Invoice"** buttons milte hain.
  4. **Flexible API Lookup (`app/api/orders/route.ts`):** Orders API me phone number matching aur case-insensitive order number query add ki gayi.
* **Review Point:** Browser me `/track-order` open karke apna order number ya phone search karein.

---

## ✅ Phase 9: Royal Promo Coupon & Discount Engine (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Zustand Discount Engine (`lib/cartStore.ts`):** `Coupon` model, persistent `appliedCoupon`, `applyCoupon`, `removeCoupon`, `getDiscountAmount`, aur `getFinalTotal` activate kiye. Built-in coupons register kiye (`ROYAL10` for 10% off, `WEDDING5000` for ₹5,000 off, `ATELIER15` for 15% off).
  2. **Interactive Cart Drawer UI (`CartDrawer.tsx`):** Promo code input, quick coupon click chips, error/success validation, active coupon badge with remove button, discount line, aur live updated Final Payable amount render kiye.
  3. **Cart Page & Checkout Sync (`CartSummary.tsx`, `OrderSummary.tsx`, `checkout/page.tsx`):** `/view-cart` aur `/checkout` dono par coupon system sync kiya gaya.
  4. **WhatsApp & Database Order Sync:** Applied coupon ka discount database me recorded total amount me deduct hota hai aur WhatsApp checkout message me coupon breakdown ke sath show hota hai.
* **Review Point:** Cart Drawer me `ROYAL10` ya `WEDDING5000` apply karke instant discount breakdown aur WhatsApp message check karein.

---

## ✅ Phase 10: Atelier Admin Live Order Milestone & Tailoring Controller (`/admin/orders`) (Completed)
* **Status:** Done & Verified
* **What was done:**
  1. **Interactive 6-Stage Milestone Pipeline:** Admin orders table aur details modal me 6 royal bespoke milestones (`PENDING_WHATSAPP` &rarr; `CONTACTED` &rarr; `MEASUREMENTS_RECEIVED` &rarr; `IN_STITCHING` &rarr; `DISPATCHED` &rarr; `DELIVERED`) connect kiye. Admin kisi bhi stage par 1-click se status change kar sakta hai.
  2. **1-Click Quick "Advance &rarr;" Button:** Har order row aur details modal me next milestone par seedha move karne ka direct button diya gaya hai.
  3. **Live Customer Tracker Preview Link:** Har order ke modal me direct link (`/track-order?query=...`) diya gaya hai, jisse Admin turant check kar sakta hai ki customer ko unke screen par live status kaisa dikh raha hai.
  4. **Editable Bespoke Tailoring & Fit Notes:** Admin customer ke measurement details, custom fit notes, ya special delivery requests ko modal ke andar real-time edit aur save kar sakta hai jo database me instantly persist hote hain.
  5. **Quick Modal Triggers:** Table me order number ya eye button par click karte hi order dossier, milestone controls, items summary, tax invoice link aur direct WhatsApp chat open ho jate hain.
* **Review Point:** `/admin/orders` page par kisi order ka status advance karke ya modal open karke live milestone controller aur tailoring notes test karein.

