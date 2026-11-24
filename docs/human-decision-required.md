# Human Decisions Required

This document tracks design, UX, and architectural decisions requiring user/stakeholder review before or during implementation.

> **Status Tags:**  
> ` 🟡 Pending Review` — Decision is open and awaiting user choice.  
> ` | ✅ | Decided` — Option chosen and confirmed.  
> ` ⚪ Deferred` — Postponed to a future phase.

---

## 🟡 Pending Decisions (Immediate: Phase 5 & 6)

### DEC-001: Listing Card Photo Presentation on Feed
* **Phase:** Phase 5 (Feed Page)
* **Wireframe Reference:** [`docs/wireframes/post design on feed.jpeg`](file:///home/arobey/ashe-pashe/docs/wireframes/post%20design%20on%20feed.jpeg)
* **Context:** When users browse listings on the home feed, how should multiple photos be presented on each card?
* **Options:**
  * **Option A (Recommended & Chosen): Single primary thumbnail with photo count badge** (e.g., "1/4"). Fast rendering, clean touch targets, clicking navigates to full listing.
  * **Option B: Inline mini-carousel** (swipeable images directly on the feed card). Gives instant photo preview without opening the listing, but increases DOM size and can conflict with mobile vertical scrolling.
* **Status:** `✅ Decided`
* **Choice:** Option A (Single primary thumbnail with photo count badge, e.g., "1/4")
* **Rationale:**
  1. Prevents horizontal gesture conflicts with vertical scrolling on mobile touchscreens.
  2. Exactly matches our hand-drawn feed card wireframe layout.
  3. Minimizes DOM nodes, memory footprint, and network requests on mobile devices.
  4. The full multi-photo interactive carousel is reserved for the listing detail page (`Phase 7`).

---

### DEC-002: Feed Pagination Strategy
* **Phase:** Phase 5 (Feed Page)
* **Context:** How should additional listings be loaded when scrolling down the main feed?
* **Options:**
  * **Option A: "Load More" button.** Provides predictable user control, works reliably on mobile, and allows users to reach footer or bottom navigation without infinite loading traps.
  * **Option B (Chosen): Infinite scroll with an end-of-results state.** Automatically loads next pages using an IntersectionObserver sentinel element at the bottom of the feed with a small centered spinner during fetch and a clean end note when complete. Feed container has `pb-20` on mobile.
* **Status:** `✅ Decided`
* **Choice:** Option B (Infinite scroll with end-of-results state)
* **Rationale:** Seamless modern browsing experience on feed with explicit sentinel observer, spinner indicator during page fetch, clean completion notice ("You've reached the end — showing all available listings within your active radius"), and `pb-20` spacing guarding mobile bottom navigation.

---

### DEC-003: Default Feed Sorting & Geolocation Prompt
* **Phase:** Phase 5 (Feed Page) & Phase 6 (Search)
* **Context:** When a visitor lands on the homepage for the first time, what should they see by default?
* **Options:**
  * **Option A (Recommended & Implemented): Default to "Newest Listings" nationwide/city-wide without an immediate browser permission prompt.** A visible "Near Me" chip or button allows them to trigger GPS location when desired. When location is granted, default to a 3 km radius around coordinates.
  * **Option B: Prompt for GPS location immediately on load** to sort by nearest within 3 km. If denied, fall back to newest. (May lead to permission bounce rate).
* **Status:** `✅ Decided`
* **Choice:** Option A (Default to "Newest Listings" with on-demand "Near Me" trigger button defaulting to 3 km radius)
* **Rationale:** Prevents permission-prompt bounce and respects browser privacy on first load. Provide a prominent "Near Me" chip or trigger button in the search/filter header so users can activate GPS discovery on demand. When location is granted, default to a 3 km radius around the user's coordinates.

---

### DEC-004: Mobile Search Experience (Map vs. List)
* **Phase:** Phase 6 (Search & Filter)
* **Context:** How should the Leaflet map and listing cards coexist on mobile screens (< 768px)?
* **Options:**
  * **Option A (Recommended & Implemented): View Toggle Button (Floating "Map / List" switcher).** Fullscreen list view by default, tapping the floating pill switches seamlessly to full map view with pin popups. Desktop uses side-by-side split view.
  * **Option B: Split view on mobile.** Half screen map on top, scrollable cards on bottom. (Can feel cramped on smaller phone screens).
* **Status:** `✅ Decided`
* **Choice:** Option A (View Toggle Button — Floating "Map / List" switcher)
* **Rationale:** On mobile screens (< 768px), half-and-half split view leaves too little room for listing details and makes map interactions cramped. A floating toggle pill allows full-screen list scrolling by default and instant switching to a full Leaflet map view with pin popups. Keep side-by-side split layout for desktop (≥ 768px).

---

### DEC-005: Map Marker Presentation on Search Map
* **Phase:** Phase 6 (Search & Filter)
* **Context:** How should accommodation listings be displayed on the Leaflet map?
* **Options:**
  * **Option A (Recommended & Implemented): Compact Price Badges** (e.g., "৳5,000" pill), scaling and highlighting when the listing card is hovered, expanding into a rich preview popup upon click (Airbnb style).
  * **Option B: Classic Map Pin Markers** (standard colored map pin icons) with popups.
* **Status:** `✅ Decided`
* **Choice:** Option A (Compact Price Badges, e.g., "৳3,500" pill)
* **Rationale:** Airbnb-style price pills show monthly rent directly on the map surface, which is far more useful for comparing accommodations than generic pins. When a user hovers a listing card, highlight the corresponding badge; when clicked, open a compact listing preview modal/card.

---

### DEC-006: Search Radius Adjustment Control
* **Phase:** Phase 6 (Search & Filter)
* **Context:** When a user sets a center pin, how should they adjust the search radius (e.g., 1 km, 3 km, 5 km, 10 km)?
* **Options:**
  * **Option A (Recommended & Implemented): Discrete Quick-Tap Radius Chips (1 km, 3 km [Default], 5 km, 10 km).** Optimized for touch devices and rapid filter changes with minimal friction.
  * **Option B: Continuous Range Slider (0.5 km to 15 km)** with real-time numeric value display.
* **Status:** `✅ Decided`
* **Choice:** Option A (Discrete Quick-Tap Radius Chips: 1 km, 3 km [Default], 5 km, 10 km)
* **Rationale:** Discrete chips provide immediate, single-tap adjustments with clear targets for mobile touch. Sliders are harder to adjust accurately on phones and cause excessive re-querying during drag gestures.

---

### DEC-007: Desktop Map Display Preference
* **Phase:** Phase 6 (Search & Filter)
* **Context:** How should desktop users interact with the map alongside the listing feed?
* **Options:**
  * **Option A (Recommended & Implemented): Side-by-Side Split with "Show / Hide Map" Toggle.** Filter sidebar on left, listings in center, sticky interactive map on the right, with a quick toggle to collapse the map for a wider 3-column feed.
  * **Option B: Fixed Side-by-Side (Always Visible).** Map is permanently visible on screens ≥ 1024px without a hide toggle.
* **Status:** `✅ Decided`
* **Choice:** Option A (Side-by-Side Split with "Show / Hide Map" Toggle)
* **Rationale:** Provides the best of both worlds: an interactive split-screen map on desktop by default, with a toggle allowing users who prefer browsing a wider multi-column feed of cards to collapse the map view.

---

### DEC-008: Listing Detail Photo Presentation on Desktop
* **Phase:** Phase 7 (Listing Detail Page)
* **Context:** How should accommodation photos be arranged on larger screens (desktop/tablet)?
* **Options:**
  * **Option A (Recommended & Implemented): Full-Width Main Carousel with Horizontal Thumbnail Strip.** Guarantees consistent high visual quality regardless of whether a student uploads 1 photo or 8 photos. Includes a fullscreen lightbox dialog for in-depth viewing.
  * **Option B: Airbnb-Style Multi-Grid (1 large photo + 4 small grid photos).** Requires at least 5 photos to render without empty gaps or asymmetrical layout jumps.
* **Status:** `✅ Decided`
* **Choice:** Option A (Full-Width Main Carousel with Horizontal Thumbnail Strip)
* **Rationale:** Guarantees consistent high visual quality regardless of whether a student uploads 1 photo or 8 photos. Includes a fullscreen lightbox dialog for in-depth viewing.

---

### DEC-009: Listing Location Privacy & Pin Precision
* **Phase:** Phase 7 (Listing Detail Page)
* **Context:** For safety and privacy of students and female-only accommodations, how exact should the public Leaflet map coordinates be on the detail page?
* **Options:**
  * **Option A: Neighborhood Area Radius Circle with disclaimer note.** Shows general vicinity, nearby universities, and transit without exposing the exact residential floor/rooftop until the student contacts the host.
  * **Option B: Exact Pinpoint Pin.** Places a pin directly on exact coordinates.
* **Status:** `✅ Decided`
* **Choice:** Both Options Supported (User Choice: Exact Pin + Nearby Area Radius with Off-Centered Circle)
* **Rationale:** Keep both options for the user to choose from. For exact location, use a pinpoint pin marker. For nearby area radius, use an off-centered circle (~260m) as visual reference for the user without revealing exact coordinates, providing neighborhood context while safeguarding resident privacy.

---

### DEC-010: Host Contact Details Access Strategy
* **Phase:** Phase 7 (Listing Detail Page)
* **Context:** How should seekers connect with hosts?
* **Options:**
  * **Option A: Action-Gated Contact Modal with Phone Copy + Call Trigger.** Requires users to be signed in to view the host's direct phone number, protecting numbers from web scrapers and unauthorized callers while displaying fraud safety reminders.
  * **Option B: Plain Unprotected Phone Number directly in page text.** Accessible to unauthenticated scrapers without safety prompts.
* **Status:** `✅ Decided`
* **Choice:** Option A (Action-Gated Contact Modal with User Profile Visibility Control)
* **Rationale:** Users must log in to view host contact information, protecting against scrapers and displaying fraud safety reminders. Hosts can choose whether to display their contact information in their profile/listings; if and only if the host chooses to show it, other users can log in to view it. When disabled, users communicate via listing comments.

---

### DEC-011: Public Listing Questions / Comments Moderation Policy
* **Phase:** Phase 7 (Listing Detail Page)
* **Context:** Who can delete or hide public questions asked on accommodation listings?
* **Options:**
  * **Option A (Recommended & Implemented): Author can delete their own comment; Host (Listing Owner) & Admin can moderate/delete any comment on their listing.** Encourages transparency while giving hosts control against spam or trolling.
  * **Option B: Only Admin can delete comments.** Reduces host control over their listing thread.
* **Status:** `✅ Decided`
* **Choice:** Option A (Author can delete own comment; Host & Admin can moderate/delete any comment on their listing)
* **Rationale:** Preserves author rights while giving hosts and admins essential moderation authority over discussions on their property.

---

### DEC-012: Private Messaging & Photo Sharing Between Users
* **Phase:** User Messaging Feature
* **Context:** Providing private 1-on-1 messaging for users to communicate, share accommodation photos, and exchange contact information securely.
* **Options & Decisions:**
  * **Navigation Placement:** Expanded Mobile bottom navigation to 5 tabs (Feed, Search, Post [+], Messages, Profile) with real-time unread badge counter, and Desktop sidebar link.
  * **Listing Context Header:** Pinned compact listing preview card (title, rent, photo thumbnail, and link) at the top of the chat thread when inquiry initiates from a listing.
  * **Host Contact Actions:** If host phone number is visible (`showContactInfo === true`), show both "Message Host" and "Call / Contact". If host hides phone number, display only "Message Host" so users can still communicate privately without exposing personal phone numbers.
* **Status:** `✅ Decided`
* **Choice:** 5-tab Mobile bottom bar + pinned listing context card + conditional dual contact actions.
* **Rationale:** Maximizes accessibility and privacy for students and hosts while enabling safe photo and contact exchange within the application.

---

### DEC-013: Saved Listings Unsave Behavior & Undo Grace Period
* **Phase:** Phase 10 (Saved Listings)
* **Context:** When a user clicks the bookmark icon on a saved listing page to remove it, how should the UI handle accidental taps?
* **Options:**
  * **Option A (Recommended & Implemented): Optimistic card removal with floating 6-second "Undo" toast.** The card disappears smoothly from the list; a compact toast with an "Undo" action appears. Clicking Undo restores the card and re-saves the listing in the DB.
  * **Option B: Immediate removal without undo option.** Unsaving immediately deletes the card from view with no recovery option unless the user finds the listing again on the feed.
  * **Option C: Confirmation dialog before removing.** Shows a modal prompt on every unsave click. (Creates excessive friction for quick cleanup).
* **Status:** `✅ Decided`
* **Choice:** Option A (Optimistic removal with 6-second floating Undo toast)
* **Rationale:** Balances frictionless fast cleanup with protection against accidental taps on mobile touchscreens without intrusive confirmation modal popups.

---

### DEC-014: User Profile Tabs Architecture & Contact Privacy Policy
* **Phase:** Phase 11 (User Profile)
* **Wireframe Reference:** [`docs/wireframes/user profile.jpeg`](file:///home/arobey/ashe-pashe/docs/wireframes/user%20profile.jpeg)
* **Context:** How should user profile information, listings, and privacy preferences be presented?
* **Options:**
  * **Option A (Recommended & Implemented): Wireframe-inspired 3-tab layout (Overview, Listings, Saved [Owner only]) with strict phone privacy masking.** Displays cover banner with fallback geometry, overlapping avatar, About Me card with attributes, and interest chips. Phone number is visible only to logged-in users if the user enabled `showContactInfo` in profile settings, protecting numbers from web scrapers.
  * **Option B: Single continuous page without tabs.** Long scrollable page with about section, all listings, and saved listings stacked vertically.
* **Status:** `✅ Decided`
* **Choice:** Option A (Wireframe-inspired 3-tab layout with strict phone privacy masking)
* **Rationale:** Prevents vertical scroll fatigue on mobile, matches hand-drawn wireframe specification, and safeguards personal phone numbers from scrapers.

---

### DEC-015: Admin Moderation Actions & Real-Time Workflow
* **Phase:** Phase 12 (Admin Panel & Moderation)
* **Context:** How should administrators triage user reports and moderate student accommodation listings?
* **Options:**
  * **Option A (Recommended & Implemented): Two-tab unified moderation hub (Reports Queue + Listings Moderation) with one-click inline actions.** Open reports display embedded accommodation snippet and allow one-click Resolve/Dismiss with Reopen capability. Listings table/card view allows instant Approve/Reject/Set Pending state changes.
  * **Option B: Separate isolated admin views on separate URLs with full-page form reloads.**
* **Status:** `✅ Decided`
* **Choice:** Option A (Two-tab unified moderation hub with one-click inline actions)
* **Rationale:** Allows moderators to rapidly review reported spam or fraudulent listings and change visibility states without page reloads or tedious multi-step workflows.

---

### DEC-016: Official Vector Brand Mark & Dual Logo Representation
* **Phase:** Branding & Final Integration
* **Context:** Creating the visual brand identity for "ashepashe" (আশেপাশে), representing nearby student accommodations and community housing.
* **Options:**
  * **Option A (Recommended & Implemented): Geolocation Pin embracing Home Shelter & Bengali Script.** Features an emerald gradient map pin with a warm amber arched doorway and beacon window, paired with "ashepashe" typography and Bengali script "আশেপাশে". Dual format: `logo-icon.svg` (compact 64x64) and `logo.svg` (full lockup 240x60). Dark and light mode adaptive using design tokens.
  * **Option B: Generic typographic wordmark without graphic icon mark.**
* **Status:** `✅ Decided`
* **Choice:** Option A (Geolocation Pin embracing Home Shelter & Bengali Script with dual icon/full formats)
* **Rationale:** Instantly communicates geolocation proximity ("nearby") and housing security while honoring the local cultural context with authentic Bengali typography.

---

### DEC-017: Search Page Wireframe Remodeling & Accommodation Posting Controls
* **Phase:** Search & Post Flow Remodeling
* **Wireframe Reference:** [`docs/wireframes/search page desktop view.png`](file:///home/arobey/ashe-pashe/docs/wireframes/search%20page%20desktop%20view.png), [`docs/wireframes/search page mobile view.png`](file:///home/arobey/ashe-pashe/docs/wireframes/search%20page%20mobile%20view.png)
* **Context:** Aligning the Search and Post an Accommodation flows with client wireframes and privacy guidelines.
* **Decisions Implemented:**
  * **Search Page Desktop Layout:** Replaced vertical sidebar with top search bar (search input, Sort: Newest ⌵, Show/Hide Map) + horizontal filter bar (Pinned Location card with clickable clear, Radius [ 2 ] km input, Type ⌵, Price ⌵, Gender ⌵, Tenant ⌵ dropdown pills). Left 2-column cards grid, right sticky Leaflet map.
  * **Search Page Mobile Layout:** Mobile search bar with filter sheet button, horizontal scrollable filter pills, and a floating centered pill toggle ("Map View" ↔ "List View"). In Map View, full-screen map with floating selected accommodation preview card at bottom above tab bar.
  * **Interactive Listing Cards:** Entire card body (photo, title, rent, card container) navigates to listing detail page `/[lang]/listings/[id]`, stopping propagation for interactive save/action buttons.
  * **Dynamic Save Count:** Save bookmark button displays real-time `savedCount` that increments/decrements immediately with optimistic feedback and server sync.
  * **Nearby Area Privacy Guard:** If poster selects "Nearby Area" (`locationPrecision === "APPROXIMATE"`), exact pin toggle is disabled/hidden on public detail view; an off-centered circle (~260m) with privacy explanation note is rendered.
  * **Post Accommodation Form Refinements:** Upload photos from user device only (no URL input); integer rent input without spinners; removed price preset buttons and smart suggestions chips; Step 3 fields default to blank with `e.g.` placeholders.
* **Status:** `✅ Decided`
* **Choice:** Full implementation matching hand-drawn wireframes and privacy rules.
* **Rationale:** Maximizes search efficiency, eliminates visual clutter, aligns exactly with client wireframes, and protects poster privacy.

---

### DEC-018: Full-Width (Fluid / Edge-to-Edge) Responsive Layout Adoption
* **Phase:** Global Layout & UX Refinement
* **Context:** Migrating from restrictive boxed containers (`max-w-7xl`, `max-w-6xl`, `max-w-5xl`) to a modern Full-Width Fluid (Edge-to-Edge) responsive layout.
* **Decisions Implemented:**
  * **Full-Width App Shell:** Main view container expands edge-to-edge (`w-full`) with progressive responsive padding (`px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12`), eliminating artificial empty gutters on large monitors.
  * **Fluid Multi-Column Grids:** Listing cards on Feed, Search (without map), Saved, and Profile dynamically expand across viewports: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5`.
  * **Search Page Split:** Dynamic split with cards grid (`lg:grid-cols-2 2xl:grid-cols-3`) and sticky map (`w-96 lg:w-2/5 xl:w-5/12 2xl:w-1/3`), expanding to 5 columns when the map is toggled off.
  * **Listing Detail Page:** 12-column fluid grid (`lg:col-span-7 xl:col-span-8` content, `lg:col-span-5 xl:col-span-4` sticky booking card).
  * **Admin Moderation & Tables:** Full-width fluid data tables and report queues eliminating cramped column truncation.
  * **Form & Content Ergonomics:** Forms and reading content (e.g. bio, empty states) retain generous maximum widths for comfortable readability while sitting in fluid page containers.
* **Status:** `✅ Decided`
* **Choice:** Full adoption of responsive fluid edge-to-edge layout across all routes.
* **Rationale:** Makes full use of available screen real estate on modern desktop and ultra-wide displays while ensuring a clean, touch-friendly edge-to-edge experience on mobile devices.

---

## 🟢 Previously Decided

| ID | Topic | Decision | Date |
| :--- | :--- | :--- | :--- |
| **DEC-000** | Photo Storage Strategy | Local disk writes to `public/uploads/` with URL string storage in DB. | Phase 0 |
| **DEC-000b** | Database Engine | SQLite via Prisma (`prisma/dev.db`). | Phase 0 |
| **DEC-000c** | Map Library | Leaflet + OpenStreetMap with `ssr: false`. | Phase 0 |

