# Alsh Designer — Dynamic Couture Hero & Point Picker Roadmap

> **Workflow Rules (MUST FOLLOW):**
> 1. **Read this file first** before starting any task.
> 2. **One task at a time:** Execute only the next pending (`[ ]`) task in order.
> 3. **Update & Stop:** After completing a task, mark it `[x]` in this file, summarize what changed + verification results, and **STOP**. Wait for the user to say **`go`** before starting the next task.

---

## Phase 1: Data Model, Defaults & Hero API

- [x] **Task 1.1 — Hero Config Types, Defaults & Schema Update**
  - **Files:** `lib/heroConfig.ts` (new), `prisma/schema.prisma`, `app/api/upload/route.ts`
  - **Goal:** Define `HeroConfig` and `HeroZoomPoint` (`id`, `x`, `y`, `zoom`, `tag`, `title`, `desc`, `bannerTag`, `bannerDesc`) with safe default values matching the current hero. Add `heroConfig Json?` to `SiteSetting` in `prisma/schema.prisma` (plus `npx prisma generate`), and allow `"hero"` folder in `app/api/upload/route.ts`.
  - **Done when:** `lib/heroConfig.ts` exports typed defaults, Prisma client regenerates cleanly, and `/api/upload` accepts `folder: "hero"`.

- [x] **Task 1.2 — Admin Hero API (`/api/admin/hero`) & Server Loader**
  - **Files:** `app/api/admin/hero/route.ts` (new), `lib/heroConfig.ts`
  - **Goal:** Create `GET` and `POST` in `/api/admin/hero` (protected by `role === "ADMIN"`), validate incoming `heroConfig` (2–4 points clamped to `0–100%` and zoom `1.5–4.0`), save into `SiteSetting.heroConfig`, and call `revalidatePath("/")`. Add a server-side `getHeroConfig()` helper with safe fallback to defaults.
  - **Done when:** Admin API saves/loads `heroConfig` in Neon DB and triggers ISR revalidation on `/`.

---

## Phase 2: Admin Panel — Hero Studio & Instagram-Style Point Picker

- [x] **Task 2.1 — Admin Hero Page & Sidebar Navigation**
  - **Files:** `components/admin/AdminSidebar.tsx`, `app/(admin)/admin/hero/page.tsx` (new)
  - **Goal:** Add `"Hero Showcase"` navigation link to `AdminSidebar.tsx` and create `/admin/hero` server page that loads `getHeroConfig()` and renders `AdminHeroManager`.
  - **Done when:** `/admin/hero` route is accessible in Admin Atelier sidebar.

- [x] **Task 2.2 — Build `AdminHeroManager` with Interactive Point Picker**
  - **Files:** `components/admin/AdminHeroManager.tsx` (new)
  - **Goal:** Build the visual editor:
    1. **Background Image & Front Garment Cutout Uploaders** (with Cloudflare R2 upload + WebP compression).
    2. **Hero Copy & CTA Fields** (Eyebrow, Title, Italic Subtitle, Description, Primary/Secondary CTA text & links).
    3. **Instagram-Tag Style Interactive Canvas:** Display the uploaded garment image; clicking anywhere on the image drops a numbered pin (`01`, `02`, `03`, up to 4 points) at exact `(x%, y%)` coordinates. Selecting a pin lets the admin edit its `Tag`, `Title`, `Description`, `Zoom Scale` (`1.8x–3.5x`), reorder, or delete it.
    4. **Save & Publish** button calling `POST /api/admin/hero`.
  - **Done when:** Admin can upload background + garment cutout, click on the garment to place/edit zoom points, and save to DB.

---

## Phase 3: Storefront — Dynamic `CoutureHero` Scroll & Hotspot Engine

- [x] **Task 3.1 — Connect `app/(store)/page.tsx` & Dynamic Hero Media/Copy**
  - **Files:** `app/(store)/page.tsx`, `components/home/CoutureHero.tsx`
  - **Goal:** Fetch `getHeroConfig()` in `app/(store)/page.tsx` and pass `heroConfig` prop to `CoutureHero`. Render dynamic background image, dynamic front garment cutout image, and dynamic hero headings/CTA buttons (falling back to defaults if DB is empty).
  - **Done when:** Changing background, garment image, or text in `/admin/hero` updates the live homepage.

- [x] **Task 3.2 — Dynamic Multi-Point Scroll Zoom & Auto-Flip Hotspots**
  - **Files:** `components/home/CoutureHero.tsx`, `public/css/couture-hero.css`
  - **Goal:** Replace hardcoded `74%/18%` and `86%/78%` coordinates in `CoutureHero.tsx` scroll engine with dynamic interpolation across `heroConfig.points` (`x%`, `y%`, `zoom`). Render pulsing hotspot dots and floating tooltip cards at each point's exact `(x%, y%)`, with automatic left/right tooltip flip (`x > 65%` opens left) so tooltips never clip off-screen on desktop or mobile.
  - **Done when:** Scrolling smoothly zooms and pans to every admin-selected point on any garment cutout.

---

## Phase 4: Verification & Build Check

- [x] **Task 4.1 — TypeScript, Lint & Production Build Verification**
  - **Files:** Entire workspace
  - **Goal:** Run `npx tsc --noEmit`, `npm run lint`, and `npm run build` to verify zero errors and clean production output.
  - **Done when:** All checks pass and all tasks in this roadmap are `[x]`.
