# Project Progress: ashepashe (আশেপাশে)

> **Last Updated:** November 4, 2026  
> **Current Status:** Foundation, Authentication, App Shell, Listings API, Home Feed, Search & Filter Page, and Listing Detail Page are complete. Next in queue: Remaining Phase 8 Admin Reports API & Phase 9 (Post a Listing).

---

## 📊 Quick Summary

| Phase | Description | Status |
| :--- | :--- | :--- |
| **Phase 0** | Foundation & Shared Infrastructure | ✅ Completed |
| **Phase 1** | Authentication API | ✅ Completed |
| **Phase 2** | App Shell & Responsive Layout | ✅ Completed |
| **Phase 3** | Authentication UI (Login & Register) | ✅ Completed |
| **Phase 4** | Listings CRUD & Geo-Search API | ✅ Completed |
| **Phase 5** | Feed Page (Home UI) | ✅ Completed |
| **Phase 6** | Search & Filter Page | ✅ Completed |
| **Phase 7** | Listing Detail Page | ✅ Completed |
| **Phase 8** | Comments & Reports API | ✅ Completed |
| **Messaging** | Private Messaging & Photo Sharing (DEC-012) | ✅ Completed |
| **Phase 9** | Post a Listing (Creation Flow) | ✅ Completed |
| **Phase 10** | Saved Listings | ✅ Completed |
| **Phase 11** | User Profile | ✅ Completed |
| **Phase 12** | Admin Panel & Moderation | ✅ Completed |
| **Phase 13** | Polish, Accessibility & QA | ✅ Completed |

---

## ✅ Detailed Breakdown of Completed Work

### Phase 0 — Foundation & Shared Infrastructure
* **Database & ORM:** SQLite database initialized via Prisma with models for Users, Listings, Photos, Comments, SavedListings, and Reports.
* **Singleton DB Client:** Hot-reload safe Prisma client (`src/lib/db.ts`).
* **Authentication Helpers:** Token sign and verify utilities via `jose` (`src/lib/auth.ts`).
* **Geo-Engine:** Bounding box calculations and Haversine distance formula (`src/lib/geo.ts`).
* **Type System:** Strict TypeScript contracts for API responses, user sessions, listing cards, and details (`src/types/index.ts`).
* **Route Protection:** Next.js route proxy configured with cookie checks (`proxy.ts`).
* **Seed Data:** Admin user, 3 test users, and 8 realistic Dhaka accommodation listings seeded with precise coordinates (`prisma/seed.ts`).

### Phase 1 — Authentication API
* `POST /api/auth/register`: User creation with password hashing via `bcryptjs`, JWT issuance in `HttpOnly` cookie.
* `POST /api/auth/login`: Credential validation and session cookie generation.
* `POST /api/auth/logout`: Clears session cookie securely.
* `GET /api/auth/me`: Verifies active session and returns safe public profile (never exposes password hash).

### Phase 2 — App Shell & Navigation
* **Responsive Layout (`src/components/layout/AppShell.tsx`):**
  * **Mobile (< 768px):** Fixed bottom tab bar (Feed, Search, Post [+], Profile).
  * **Desktop (≥ 768px):** Persistent left sidebar with navigation links and user account menu.
* **Layout Integration:** Root layout wraps all localized pages inside `AppShell`.
* **Client Session Hook (`src/hooks/useCurrentUser.ts`):** Fetches session status and manages reactive auth states.

### Phase 3 — Authentication UI
* **Login View (`/[lang]/login`):** Email and password form, validation error messages, and `?from=` redirect handling.
* **Register View (`/[lang]/register`):** User registration form with name, email, password, phone, and occupation selection.
* **Action Gate Helper:** Intercepts unauthenticated user actions (e.g., Post, Save) and routes to login with return path.

### Phase 4 — Listings API
* `GET /api/listings`:
  * Fast indexed bounding box query + in-memory Haversine distance filtering.
  * Multi-filters for rent range, listing type, gender preference, tenant type, and availability.
  * Sorting support (newest, price ascending/descending, nearest).
* `POST /api/listings`: Authenticated listing creation with multipart photo upload handling to `public/uploads/`.
* `GET /api/listings/[id]`: Returns full listing details including author, photos, comments count, and save count.
* `PATCH /api/listings/[id]/status`: Owner-only toggle between available and rented/hidden.
* `DELETE /api/listings/[id]`: Owner-only listing deletion with database cascade.

### Phase 5 — Feed Page (Home)
* **Server-Rendered Entry (`src/app/[lang]/page.tsx`):** Fetches initial listings directly via DB helper for fast first paint without waterfall. Defaults to newest nationwide/city-wide listings without an upfront permission prompt (DEC-003 Option A).
* **ListingCard Component (`src/components/feed/ListingCard.tsx`):** DEC-001 Option A implementation — single primary thumbnail with photo count badge (e.g. "1/4") preventing mobile gesture collisions, flat information drawer, share link copier, and save toggle.
* **Responsive Feed Layout (`src/components/feed/FeedContainer.tsx`):** DEC-002 Option B & DEC-003 Option A — infinite scrolling with IntersectionObserver sentinel element, centered loading spinner, clean end note, on-demand "Near Me" chip defaulting to 3 km radius, `pb-20` mobile container padding, type filter chips, and grid/feed view toggles.

### Phase 6 — Search & Filter Page
* **Server-Rendered Search Entry (`src/app/[lang]/search/page.tsx`):** Parses URL parameters, pre-fetches initial search query server-side, and delivers SSR-rendered results.
* **URL-Driven State:** Query string synchronization for `q`, `area`, `lat`, `lng`, `radius`, `minRent`, `maxRent`, `type`, `genderPreference`, `tenantType`, and `sort` for bookmarkable, shareable search URLs without full page reloads.
* **Interactive Leaflet Map (`src/components/search/SearchMap.tsx`):**
  * Dynamic `ssr: false` client import.
  * Draggable center pin with visual radius boundary circle.
  * Map click listener to drop/move center pin.
  * DEC-005 Option A: Custom compact price badge markers (`৳...`) with hover scaling and detail popups.
  * HTML5 Geolocation "Locate Me" button.
* **Filter Controls (`src/components/search/FilterControls.tsx`):**
  * Rent range inputs with quick price bracket presets (< 5k, 5k-10k, 10k-20k, 20k+).
  * Accommodation type, gender preference, and tenant type toggle chips.
  * DEC-006 Option A: Discrete quick-tap radius adjustment chips (1 km, 3 km [Default], 5 km, 10 km) and clear location action.
  * Reset filters action.
* **Responsive Search Experience (`src/components/search/SearchContainer.tsx`):**
  * DEC-003 Option A: Prominent "Near Me" GPS trigger button in search header defaulting to 3 km radius.
  * DEC-004 Option A: Floating "Map / List" switcher pill on mobile (< 768px) with full-screen list scrolling by default.
  * DEC-007 Option A: Side-by-side desktop layout (≥ 768px) with "Show / Hide Map" toggle expanding listing cards to 3 columns.
  * Debounced query execution on inputs and instant fetch on discrete filter clicks.

### Phase 7 — Listing Detail Page
* **Server-Rendered Listing Detail (`src/app/[lang]/listings/[id]/page.tsx`):**
  * Direct DB query via `getListingById` avoiding internal HTTP waterfalls.
  * Streaming dynamic rendering wrapped in Suspense with customized pulse skeleton (`loading.tsx`).
  * Dynamic SEO metadata generation (`generateMetadata`) with localized titles and descriptions.
  * Dedicated 404 page (`not-found.tsx`) matching design system.
* **Photo Carousel & Lightbox (`src/components/listing/ListingGallery.tsx`):**
  * DEC-008 Option A: Responsive Embla Carousel (`Carousel` from shadcn) supporting local `/uploads/` and remote URLs.
  * Photo counter overlay pill (`1 / 5`) and thumbnail strip on desktop/tablet.
  * Fullscreen dialog lightbox with keyboard and click navigation.
* **Accommodation Details & Flat Information (`src/components/listing/ListingDetailsSection.tsx`):**
  * Accommodation type, gender preference, tenant type, and available-from chips.
  * Facilities chip grid with dynamic icons (WiFi, Attached Bath, Generator, Lift, etc.).
  * Collapsible flat information accordion (`Accordion` from shadcn/Base UI) for rooms, washrooms, balconies, and floor level.
* **Interactive Neighborhood Map (`src/components/listing/ListingLocationMap.tsx`):**
  * Dynamic `ssr: false` client import.
  * DEC-009: User choice between Exact Location Pin and Nearby Area Radius (off-centered ~260m circle protecting resident privacy).
  * External link trigger to Google Maps for navigation.
* **Host Card & Contact Drawer (`src/components/listing/OwnerCard.tsx`):**
  * Host avatar, name, occupation, institution, and profile link.
  * DEC-010 Option A: Action-gated contact dialog requiring login; respects host profile visibility setting (`showContactInfo`) with fallback to public comments.
  * Copy-to-clipboard and 1-tap call triggers + safety reminders.
* **Host Controls Panel (`src/components/listing/OwnerControls.tsx`):**
  * Owner and Admin moderation tools: "Mark as Rented", "Mark as Available", "Hide Listing".
  * Listing deletion with destructive confirmation dialog.
* **Action-Gated Bookmarks & Reports (`src/components/listing/ListingDetailContainer.tsx` & `ReportModal.tsx`):**
  * Optimistic bookmark toggle synced with `POST /api/saved`.
  * URL share button with clipboard feedback.
  * Report modal with structured reason options (`SCAM`, `INACCURATE`, `NO_LONGER_AVAILABLE`, etc.) submitting to `POST /api/reports`.
* **Discussions & Comments Thread (`src/components/listing/CommentsSection.tsx`):**
  * Chronological comments feed with author avatars, names, and relative timestamps.
  * Action-gated comment posting via `POST /api/listings/[id]/comments`.
  * DEC-011 Option A: Author, Host (Listing Owner), & Admin comment moderation deletion controls via `DELETE /api/listings/[id]/comments/[commentId]`.
* **Responsive Layout Split:**
  * **Desktop (≥ 768px):** 2-column layout (wide media + details on left, sticky pricing, host card, and actions on right).
  * **Mobile (< 768px):** Touch-friendly single column with a fixed bottom sticky pricing and action bar (`bottom-16` above bottom navigation) with ≥ 44px tap targets.

### Phase 8 — Comments & Reports API
* `POST /api/listings/[id]/comments`: Authenticated comment submission with character limits (max 1000) and author metadata response.
* `GET /api/listings/[id]/comments`: Public retrieval of active comments for a given listing.
* `DELETE /api/listings/[id]/comments/[commentId]`: Authorization guard allowing comment author, listing owner, or platform admin to delete.
* `POST /api/reports`: Authenticated report creation supporting enumerated reasons (`SCAM`, `INACCURATE`, `NO_LONGER_AVAILABLE`, `DUPLICATE`, `INAPPROPRIATE`, `OTHER`) with listing existence validation.
* `GET /api/reports`: Admin-only paginated moderation queue with status filtering (`OPEN`, `RESOLVED`, `DISMISSED`, `ALL`), including reporter, listing thumbnail, and reviewer relations.
* `GET /api/reports/[id]`: Secured detail lookup accessible only by the filing reporter or platform admin.
* `PATCH /api/reports/[id]`: Admin-only moderation action to resolve or dismiss reports, automatically recording reviewer ID and timestamp.

### Private Messaging & Photo Sharing (DEC-012)
* **Data Layer (`Conversation` & `Message`):**
  * Indexed Prisma models in SQLite (`prisma/dev.db`) storing participant IDs, listing context relation, message texts, and local disk photo uploads.
* **Backend API (`/api/conversations`):**
  * `GET /api/conversations`: Returns user's conversations with other participant profile, latest message preview, unread count, and listing snippet.
  * `POST /api/conversations`: Starts or finds an existing 1-on-1 thread with optional listing inquiry reference.
  * `GET /api/conversations/[id]`: Loads full conversation thread, participant details, and marks unread messages as read.
  * `POST /api/conversations/[id]/messages`: Handles text and multipart photo uploads saving to `public/uploads/messages/`.
  * `GET /api/conversations/unread-count`: Lightweight badge count endpoint for real-time unread indicators.
* **UI & Responsive Navigation:**
  * **App Shell:** Expanded Mobile bottom navigation to 5 tabs (Feed, Search, Post [+], Messages, Profile) with live unread badge, and Desktop left sidebar link.
  * **Listing Integration (`OwnerCard` & mobile bottom bar):** If host allows phone visibility, shows both "Message Host" and "Call / Contact"; if phone is hidden, shows only "Message Host" protecting resident privacy.
  * **Inbox View (`/[lang]/messages` & `/[lang]/messages/[id]`):** Responsive 2-column layout on desktop (conversations list on left, active chat on right) and smooth screen switching on mobile.
  * **Chat Thread (`ChatWindow` & `ListingContextCard`):** Pinned listing thumbnail and rent badge at top of thread, chronological message bubbles with lightbox photo viewer, image file attachment preview, and 3.5s auto-polling sync.

---

### Phase 10 — Saved Listings (Completed)
* **Saved Listings Module (`src/lib/saved.ts`):** Direct server functions `getSavedListings`, `getSavedListingIds`, and `toggleSaveListing` for direct Prisma queries without HTTP overhead in Server Components.
* **Bookmark & Saved API (`POST` & `GET /api/saved`):**
  * `POST /api/saved`: Toggles save/unsave for a listing, returns `{ saved: boolean, listingId: string, savedCount: number }`.
  * `GET /api/saved`: Auth-protected; supports `?idsOnly=true` returning string IDs, or returns full `ListingCard[]` with photo records, owner info, and badges.
* **Saved Listings Page (`src/app/[lang]/saved/page.tsx`):**
  * Server Component verifying cookie session; redirects unauthenticated visitors to `/${lang}/login?from=/${lang}/saved`.
  * Calls `getSavedListings` directly on the server and renders `SavedListingsContainer`.
* **Client Container (`SavedListingsContainer.tsx` & `SavedEmptyState.tsx`):**
  * Responsive layout: mobile (<768px) and desktop (>=768px) in a single component using design tokens.
  * Live unsave toggle with a temporary floating "Undo" banner restoring saved state with a single tap.
  * View mode switcher (Grid vs Feed) and status filter (All vs Available Only).
  * High-quality empty state with localized bookmark illustrations and a direct call to action to explore the feed.
  * Localized in English and Bengali (`en.json`, `bn.json`).

---

### Phase 11 — User Profile (Completed)
* **User Profile Module (`src/lib/users.ts`):** `getUserProfile` (with strict phone privacy masking based on `showContactInfo` and authenticated status), `getUserListings`, and `updateUserProfile`.
* **API Endpoints (`GET` & `PATCH /api/users/[id]`):**
  * `GET /api/users/[id]`: Returns sanitized `UserPublic` profile and public accommodations.
  * `PATCH /api/users/[id]`: Owner/admin protected endpoint updating name, phone, occupation, education, location, bio, serialized interests JSON array, avatarUrl, coverUrl, and showContactInfo.
* **Profile View (`src/app/[lang]/profile/[id]/page.tsx` & `/[lang]/profile/page.tsx`):**
  * Server Component rendering wireframe-inspired cover photo banner with fallback geometry, circular avatar, name, badges, and responsive action triggers.
  * 3-tab layout: "Overview" (About Me card with contact and attributes, interests chips, listings snippet), "Listings" (grid of accommodations with empty state), and "Saved" (owner only).
* **Profile Edit Form (`src/app/[lang]/profile/edit/page.tsx` & `ProfileEditForm.tsx`):**
  * Dedicated form for editing profile fields, uploading avatar and cover photo via `/api/upload`, managing interests tags with presets, and toggling contact visibility.

---

### Phase 12 — Admin Panel & Moderation (Completed)
* **Admin Module (`src/lib/admin.ts`):** Direct server functions for platform counters (`getAdminStats`), paginated reports with relations (`getAdminReports`), accommodation moderation queue (`getAdminListings`), and moderation status mutations (`updateListingModeration`).
* **Admin API Routes:**
  * `PATCH /api/admin/listings/[id]/moderation`: Admin-only endpoint toggling accommodation status between `PENDING`, `APPROVED`, and `REJECTED`.
  * `GET /api/admin/listings`: Paginated query endpoint for filtered listings by moderation state and search keyword.
* **Admin Dashboard View (`src/app/[lang]/admin/page.tsx` & `AdminDashboardContainer.tsx`):**
  * Enforces admin session guard server-side.
  * Responsive 2-tab moderation hub: "Reports Queue" (with filters for Open, Resolved, Dismissed, All; listing previews; and one-click Resolve/Dismiss/Reopen) and "Listings Moderation" (with status filters, debounced search, responsive table on desktop, touch-friendly cards on mobile, and Approve/Reject/Set Pending actions).
  * Direct "Admin Dashboard" shield button in `ProfileHeader` for admin users.

---

### Phase 13 — Polish, Accessibility & QA (Completed)
* **Loading Skeletons:** Created matching skeleton screens for Feed (`[lang]/loading.tsx`), Profile (`profile/[id]/loading.tsx`), Saved (`saved/loading.tsx`), and Admin (`admin/loading.tsx`).
* **Empty States:** Standardized all empty states with localized copy, icons, and min 44px touch targets.
* **Error & 404 Pages:** Built localized 404 page (`[lang]/not-found.tsx`), root fallback 404 (`not-found.tsx`), localized segment error boundary with retry (`[lang]/error.tsx`), root error boundary (`error.tsx`), and `global-error.tsx`.
* **SEO Metadata:** Added localized `generateMetadata` exports across all routes (`page.tsx`, `search`, `post`, `messages`, `saved`, `profile/[id]`, `admin`).
* **Responsive Layout QA:** Added `pb-20 md:pb-6` offset to search container, verified 375px mobile and 1280px desktop layouts.
* **Design Token Audit:** Eliminated arbitrary Tailwind classes across all components in favor of standard design tokens.
* **TypeScript & Seed QA:** Strict `npx tsc --noEmit` and Turbopack `npm run build` pass cleanly with 0 errors. Verified database seed with `npm run db:seed`.

---

### Product Logo Design & Integration (Completed)
* **Vector Brand Marks:** Designed official SVG assets in `public/logo-icon.svg` (compact pin + home motif) and `public/logo.svg` (full horizontal lockup with English and Bengali script `আশেপাশে`).
* **Logo Component (`src/components/common/Logo.tsx`):** Implemented reusable component supporting `variant="icon"` and `variant="full"`, SSR-safe gradient IDs via `useId()`, and adaptive dark/light mode fills.
* **Application-Wide Integration:** Integrated into Desktop sidebar header, Mobile top bar, Login card, Register card, Auth modal, 404 error pages, and browser tab favicons (`icon.svg`, `favicon.ico`).

---

### Search Page Remodeling & Post Creation Enhancements (Completed)
* **Wireframe Search Page Remodeling (`SearchContainer.tsx` & `SearchMap.tsx`):**
  * **Desktop Layout:** Top search bar with text search input, `Sort: Newest ⌵` dropdown, and `Hide/Show Map` toggle button. Below is the horizontal filter bar featuring Pinned Location card with clear button, integer `Radius [ 2 ] km` input, and dropdown pills for `Type ⌵`, `Price ⌵`, `Gender ⌵`, `Tenant ⌵`. Two-column listing cards grid on the left and sticky interactive Leaflet map on the right (expanding to 3/4 columns when map is collapsed).
  * **Mobile Layout:** Mobile search header with filter sheet trigger button, horizontal scrollable filter pills, and a floating centered pill toggle ("Map View" ↔ "List View"). Fullscreen map view features a bottom floating preview card of the selected accommodation.
  * **Search Map Markers:** Center pin redesigned with red pulse marker, Airbnb-style price pills (`৳X,XXX`), floating radius indicator badge (`2 km radius`), and click-to-select map interaction.
* **Listing Card Interactions (`ListingCard.tsx`):**
  * Navigates to full listing page (`/[lang]/listings/[id]`) on clicking photo, title, rent, or anywhere on the card body, stopping propagation on interactive controls.
  * Immediate optimistic bookmark state toggle with dynamic `savedCount` counter displayed next to bookmark icon on both thumbnail and footer.
* **Nearby Area Privacy Guard (`ListingLocationMap.tsx`):**
  * When poster selects "Nearby Area" (`locationPrecision === "APPROXIMATE"`), exact pin toggle is disabled and hidden on the listing detail page, rendering an off-centered circle (~260m) with a privacy note.
* **Post Accommodation Form Adjustments (`PostStep*.tsx`):**
  * Upload photos from user device only (URL input option completely removed).
  * Monthly rent integer input box with spinners removed; price preset buttons removed.
  * Area and detailed address inputs streamlined with smart suggestions removed.
  * Step 3 (Details & Amenities) fields default to blank: Facilities (`[]`), Gender & Tenant Preferences (`""`), and Flat Information numeric inputs (`totalRooms`, `totalWashrooms`, `balconies`, `floorLevel`) default to blank with `e.g.` placeholders and no spinners.

---

### Full-Width (Fluid / Edge-to-Edge) Responsive Layout (Completed)
* **Global Layout Architecture (`AppShell.tsx`):**
  * Removed narrow max-width container constraints (`max-w-7xl`, `max-w-6xl`, `max-w-5xl`) in favor of fluid edge-to-edge layouts (`w-full`) with progressive responsive horizontal padding (`px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12`).
* **Fluid Dynamic Multi-Column Grids:**
  * **Feed Page (`FeedContainer.tsx` & `FeedSkeleton.tsx`):** Expanded grid from fixed 3-column max to responsive fluid columns: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5`.
  * **Search Page (`SearchContainer.tsx`):** Card grid renders 2 columns on tablet/laptop and 3 columns on ultra-wide alongside the sticky map (`lg:w-2/5 xl:w-5/12 2xl:w-1/3`), expanding to 5 fluid columns when map is collapsed.
  * **Listing Detail Page (`ListingDetailContainer.tsx`):** Modern 12-column split (`lg:col-span-7 xl:col-span-8` content, `lg:col-span-5 xl:col-span-4` sticky card) taking advantage of full screen width.
  * **Saved Listings (`SavedListingsContainer.tsx`):** Fluid multi-column cards grid filling wide screens seamlessly.
  * **Profile Page (`ProfileTabs.tsx` & `ProfileHeader.tsx`):** Fluid full-width accommodation and saved cards grids (`2xl:grid-cols-5`).
  * **Admin Panel (`AdminDashboardContainer.tsx`):** Edge-to-edge data tables and reports triage queues preventing column truncation.
* **Verification & QA:**
  * Strict TypeScript check passed (`npx tsc --noEmit` exit code 0).
  * Turbopack production build verified (`npm run build` exit code 0, 54/54 routes compiled).
  * Design tokens audit confirmed zero arbitrary values.

---

## 🚀 Status
* **All phases (0 through 13), branding, wireframe remodeling, and full-width fluid layouts are 100% complete and fully verified.**




