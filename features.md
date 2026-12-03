# ashepashe (আশেপাশে) — Platform Features & Architecture

> **Hyper-local student & bachelor accommodation discovery platform** built for university hubs and neighborhoods (Mirpur, Dhanmondi, Bashundhara, DU area, etc.).

---

## 1. Executive Summary (Presentation Hook)

**The Problem:** Finding a seat, room, or flat in Dhaka as a student or working bachelor usually means sifting through unstructured social media posts with missing rent details, vague locations, and no way to filter by gender, tenant type, or exact proximity.

**The Solution — `ashepashe`:**
A bilingual (**English & Bengali**), mobile-first, map-powered accommodation platform where anyone can browse freely, and verified community members can seamlessly switch between **seeking** and **listing** spaces—backed by radius geo-search, privacy-preserving map pins, direct in-app messaging, and community moderation.

---

## 2. Highlighted Standout Features ⭐

These are the core differentiators worth emphasizing during the presentation:

| Feature | Why It Matters | How It Works in `ashepashe` |
| :--- | :--- | :--- |
| **1. Two-Stage Geo-Proximity Engine** | Fast, accurate radius search without expensive spatial databases | Indexed SQLite bounding-box query (`getBoundingBox`) narrows candidates first, followed by exact **Haversine** great-circle distance filtering in Node.js (default **3.0 km** radius). |
| **2. Privacy-Preserving Map Pins** | Protects host safety while still showing neighborhood convenience | Hosts choose **`APPROXIMATE`** (renders an off-center circle/zone) or **`EXACT`** pin precision when posting. Approximate listings never expose exact coordinates on the detail map or Google Maps link. |
| **3. Frictionless "Browse First, Gate Actions" UX** | Zero-friction discovery for visitors without losing security | Visitors can browse the feed, use the interactive map, and inspect listings/profiles without logging in. Protected actions (Save, Comment, Message, Post, Report) trigger `ActionGate`, redirecting to `/login` with a `from=` return URL. |
| **4. 5-Step Listing Wizard + Auto-Saved Drafts** | Makes posting rich, structured listings effortless | Guided wizard (**Basic Info → Location → Details → Photos → Review**) with a **single-page mode toggle** and automatic `localStorage` draft persistence so progress is never lost. |
| **5. Contextual In-App Messaging** | Keeps seeker–host communication organized per property | Conversations are tied directly to a listing (showing a **Listing Context Card** inside the chat), support **photo attachments**, unread badge counters, and auto-polling updates. |
| **6. Full Bilingual Experience (`en` / `bn`)** | Accessible to both English- and Bengali-preferring students | Automatic `Accept-Language` locale detection in `src/proxy.ts` + instant one-click **`বাংলা` / `English`** switcher in the navigation shell preserving the current route. |

---

## 3. Complete Feature Breakdown

### A. Discovery & Feed (`/[lang]`)
- **Unified Feed:** Displays approved, available listings with photo thumbnails, monthly rent, bills-included indicator, area, accommodation type (`SEAT`, `ROOM`, `FLAT`), and distance (when location is enabled).
- **Quick Type Filter & Sorting:** Filter by `All`, `Seat`, `Room`, or `Flat`, and sort by `Newest`, `Nearest`, `Lowest Price`, `Highest Price`, or `Available Soonest`.
- **View Modes & Infinite Scroll:** Toggle between **Grid** and **Feed** layouts with pagination / load-more support.
- **"Near Me" Geolocation:** Uses browser geolocation to fetch listings within a 3 km radius via `/api/listings`.

### B. Interactive Search & Split Map (`/[lang]/search`)
- **Split Desktop / Toggleable Mobile View:** Side-by-side listing results and interactive **Leaflet + OpenStreetMap** map on desktop; instant List/Map toggle on mobile.
- **Multi-Dimensional Filtering:**
  - Keyword search (`title`, `description`, `area`, `address`)
  - Accommodation type (`SEAT`, `ROOM`, `FLAT`)
  - Monthly rent range slider (up to ৳50,000 in ৳500 steps)
  - Gender preference (`MALE`, `FEMALE`, `ANY`)
  - Tenant type (`BACHELOR`, `FAMILY`, `ANY`)
  - Search radius & location center
- **Responsive Filter Sheet:** Inline dropdowns on desktop; touch-friendly bottom/side filter sheet on mobile.

### C. Listing Detail & Engagement (`/[lang]/listings/[id]`)
- **Photo Gallery:** Multi-image carousel with ordered display (`displayOrder`).
- **Transparent Flat & Preference Specs:** Shows monthly rent, `billsIncluded`, `availableFrom`, gender & tenant preferences, custom/pre-selected **facilities tags** (e.g., Wi-Fi, kitchen, attached bath), and structured **flat info** (`totalRooms`, `totalWashrooms`, `balconies`, `floorLevel`).
- **Interactive Location Map:** Dynamic Leaflet map respecting `APPROXIMATE` vs. `EXACT` precision, plus an external "Open in Google Maps" link.
- **Community Q&A (Comments):** Authenticated users can post comments/questions on listings; authors and admins can delete/hide comments.
- **Bookmark / Save:** One-click save toggle persisted via `/api/saved` and accessible from the **Saved Listings** page (`/[lang]/saved`).
- **Share & Report:** Copy/share listing link, or flag suspicious posts via `ReportModal` (`SCAM`, `INACCURATE`, `NO_LONGER_AVAILABLE`, `DUPLICATE`, `INAPPROPRIATE`, `OTHER`).
- **Owner Controls:** Listing owners can toggle availability (`AVAILABLE`, `UNAVAILABLE`, `RENTED`, `HIDDEN`) or delete their listing directly from the detail view.

### D. Posting a Listing (`/[lang]/post`)
- **Dual Mode:** Switch between a **5-step guided wizard** and a **single-page form**.
- **Interactive Map Pin Picker:** `LocationPickerMap` lets hosts drop a pin on Dhaka neighborhoods to populate `latitude` and `longitude`, paired with the `APPROXIMATE` / `EXACT` privacy toggle.
- **Multi-Photo Upload:** Uploads images (`jpg`, `jpeg`, `png`, `webp`, `gif`, up to 10 MB each) via `/api/upload` into `public/uploads/` and attaches them in order.
- **Draft Recovery:** Automatically saves and restores in-progress form state from `localStorage`.

### E. In-App Messaging (`/[lang]/messages` & `/[lang]/messages/[id]`)
- **Listing-Contextualized Chats:** Starting a chat from a listing detail page creates or resumes a unique `(user1, user2, listing)` conversation.
- **Rich Chat Window:** Displays date separators (`Today` / `Yesterday`), read receipts (`isRead`), **photo attachments**, and a pinned **Listing Context Card** (title, rent, area, thumbnail).
- **Live Updates & Unread Badges:** Polls active conversations for new messages and updates the global unread count badge in the navigation bar.

### F. User Profiles & Privacy (`/[lang]/profile`, `/[lang]/profile/[id]`, `/[lang]/profile/edit`)
- **Unified Seeker/Lister Identity:** Every user has one account with customizable **avatar**, **cover banner**, **occupation** (Student, Job Holder, Landlord, etc.), **education**, **location**, **bio**, and **interests tags**.
- **Contact Info Privacy Control:** `showContactInfo` toggle lets users decide whether logged-in viewers can see their phone number (unauthenticated visitors never see phone numbers).
- **Profile Tabs:** View a user's active listings and profile stats (`listings`, `savedListings`, `comments`).

### G. Authentication & Access Control (`/[lang]/login`, `/[lang]/register`)
- **JWT Cookie Sessions:** Passwords hashed with `bcryptjs`; sessions signed with `jose` (HS256, 7-day expiry) and stored in `HttpOnly`, `SameSite=Lax` cookies.
- **Edge/Proxy Route Protection (`src/proxy.ts`):**
  - Protects private pages (`/post`, `/saved`, `/messages`, `/profile/edit`, `/admin`) and mutating API routes.
  - Redirects already-authenticated users away from `/login` and `/register`.
  - Enforces `ADMIN` role on `/admin` and `/api/admin/*` + report moderation endpoints.

### H. Admin Moderation Dashboard (`/[lang]/admin`)
- **Platform Overview Stats:** Live counters for open reports, pending listings, total listings, and total users.
- **Report Queue:** Filterable by `OPEN`, `RESOLVED`, `DISMISSED`, or `ALL`, showing reporter info, reason badge, details, and quick actions to resolve/dismiss or moderate the target listing.
- **Listing Moderation:** Searchable listing table with status filters (`PENDING`, `APPROVED`, `REJECTED`, `ALL`) allowing admins to approve, reject, or restore listings.

---

## 4. Responsive Design & Navigation (`AppShell`)

Every feature is built in a single responsive layout:
- **Desktop (`≥ 768px`):** Persistent left sidebar (`AppShell`) with branding, Feed, Search, Post Listing, Messages (with unread badge), Saved, Admin (for admins), language switcher, and user profile/logout card.
- **Mobile (`< 768px`):** Fixed bottom tab bar optimized for thumb reach (`Feed`, `Search`, `Post [+]`, `Messages`, `Profile`) plus mobile-friendly sheets and touch targets.

---

## 5. Technical Stack & Architecture Summary

| Layer | Implementation |
| :--- | :--- |
| **Framework** | Next.js 16 (App Router, React 19, TypeScript strict) |
| **Database & ORM** | SQLite (`prisma/dev.db`) via Prisma ORM (`User`, `AccommodationListing`, `ListingPhoto`, `Comment`, `SavedListing`, `Report`, `Conversation`, `Message`) |
| **Styling & UI** | Tailwind CSS v4 + shadcn/ui + Radix UI + `lucide-react` |
| **Maps** | Leaflet + OpenStreetMap (`react-leaflet`) loaded dynamically with `ssr: false` |
| **Auth** | `jose` JWT + `bcryptjs` + `HttpOnly` cookies |
| **i18n** | `[lang]` dynamic segment (`en` / `bn`) with dictionary JSONs & `src/proxy.ts` locale negotiation |

---

## 6. Suggested Presentation Flow (5-Minute Demo Script)

1. **Hook & Bilingual Feed (45s):** Open `/en` → show clean accommodation cards, toggle to `/bn` (`বাংলা`) to demonstrate instant localization.
2. **Geo-Search & Map (60s):** Open `/search` → adjust rent slider, filter by `SEAT` / `BACHELOR`, and show how the Leaflet map updates alongside results.
3. **Listing Detail & Privacy Pin (60s):** Open a listing → highlight flat details, facilities, **Approximate vs. Exact** location privacy, comments, and save toggle.
4. **Posting & Messaging (60s):** Show `/post` 5-step wizard (map pin picker + photo upload) → then click **Message Host** to show `/messages` with the pinned Listing Context Card.
5. **Trust & Admin Moderation (45s):** Briefly show the Report modal and `/admin` dashboard resolving a flagged listing.
