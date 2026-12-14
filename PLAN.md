# Booking System + Company Website — Project Plan

> **Status:** Finalized Plan (Ready for Phase 1 Development)  
> **Project Folder:** `booking-systems`  
> **Deployment Model:** Single-Business White-Label Template (1 business = 1 cloned repo + 1 Firebase project)  
> **Currency:** Fixed to `RM` (Malaysian Ringgit)

---

## 1. Project Vision & Architecture

We are building a **Booking System + Company Website** template designed so you can easily clone it for each new client business, plug in their Firebase keys, and hand them the Admin Panel to customize their branding, content, offerings, and bookings.

### 3 Core Parts → 2 Interfaces + Firebase (Spark Free Plan)

1. **Public-Facing Website** (`/`, `/services`) — Fixed-skeleton company website themed dynamically via **Material UI (`ThemeProvider`)** using colors, logo, text, and images stored in Firestore.
2. **Combined Admin Panel** (`/admin/*`) — Protected by **Firebase Auth**, combining:
   - **Headless CMS Module** — Edit brand/theme colors, logo, text, and images for the fixed layout.
   - **Admin Portal Module** — Manage offered Services & Products, business hours/time slots, and customer Bookings/Orders.
3. **Firebase Backend (No Separate Backend Server Needed — 100% Spark Free Plan)**
   - **Cloud Firestore:** Stores CMS config, page contents, offerings (services/products), availability rules, bookings, and slot locks.
   - **Firebase Authentication:** Email/Password login for Admin Panel access.
   - **Image Hosting:** **Cloudinary (Free Tier)** — fast global CDN, automatic image optimization, and folder separation per client.

```mermaid
flowchart LR
    Visitor["Customer / Visitor\n(No Login Required)"] --> PublicWeb["Next.js Public Website\n(Fixed Skeleton + MUI Dynamic Theme)"]
    Admin["Business Admin\n(Firebase Auth)"] --> AdminPanel["Next.js Admin Panel\n(/admin)"]

    subgraph AdminPanel["Combined Admin Panel"]
        CMS["Headless CMS\n(Theme, Logo, Text, Images)"]
        Portal["Admin Portal\n(Offerings, Hours, Bookings)"]
    end

    PublicWeb -- "Read CMS, Offerings & Availability\nSubmit Bookings (Clash Check + Transaction)" --> Firestore[("Cloud Firestore")]
    PublicWeb -. "Load Optimized Images" .-> Cloudinary["Cloudinary CDN\n(Free Tier)"]
    CMS -- "Write Settings & Page Content" --> Firestore
    CMS -- "Upload Logo & Banners" --> Cloudinary
    Portal -- "Manage Offerings, Hours & Bookings" --> Firestore
    Portal -- "Upload Item Images" --> Cloudinary
    AdminPanel -- "Sign In / Verify Admin" --> Auth["Firebase Auth"]
```

---

## 2. Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **UI Library:** Material UI (`@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`)
  - Dynamic CMS theme colors (`primary`, `secondary`, etc.) feed directly into MUI's `createTheme()` + `ThemeProvider`.
- **Database & Auth:** Firebase Web SDK (`firebase/app`, `firebase/firestore`, `firebase/auth`) — **no Firebase Storage needed**.
- **Date Picker:** `@mui/x-date-pickers` + `dayjs`
- **Image Hosting:** **Cloudinary (Free Tier)** via Unsigned Upload Preset (plus optional direct Image URL paste fallback)

---

## 3. Part 1: Public-Facing Website

### Global Shell (Fixed Layout, CMS-Managed Content & Theme)
- **Header:**
  - Uploaded Company Logo (or Company Name fallback)
  - Navigation: `Home`, `Products / Services`
  - Primary CTA button (e.g., `Book Now` — label editable in CMS)
- **Footer:**
  - Company Logo & short description
  - Quick links
  - Contact info (Phone, Email, Address, Business Hours, Social links)
  - Copyright text

### Page 1: Home (Landing Page) — `/`
Fixed skeleton sections (admin edits text, images, and colors only):
1. **Hero Section:** Headline, subheadline, primary CTA button text, hero image.
2. **About / Highlights Section:** Section title, description, supporting image, and 3 fixed highlight cards (title + short text).
3. **Featured Services / Products Preview:** Section heading + automatically renders featured active items from Firestore with a "View All" button.
4. **Bottom CTA Banner:** Closing headline, short text, and action button.

### Page 2: Products / Services Page — `/services`
1. **Page Banner:** Editable title, subtitle, and banner image.
2. **Catalog Grid:** Dynamically pulled from active `offerings` in Firestore:
   - Card displays: Image, Type badge (`Service` / `Product`), Title, Short Description, Price in `RM`, Duration (if Service).
   - Filter tabs (`All` / `Services` / `Products`) when both types exist.
   - Action button: **"Book Now"** (for Services) or **"Order / Reserve"** (for Products).

### Customer Booking / Order Flow (Guest — No Login Required)
Triggered via a clean MUI Dialog/Drawer from any item card (or Header CTA):

- **If the item is a `Service` (Date & Time Slot Booking):**
  1. Selected Service summary (Name, `RM` Price, Duration).
  2. Pick a **Date** (closed days / blocked dates disabled).
  3. Available **Time Slots** are filtered against existing bookings for that date (**whole-business scope** — once a date+time is booked by anyone, it is disabled for everyone else).
  4. Includes a **"Check / Refresh Availability"** button to reload/filter the latest date & time slots on demand.
  5. Enter customer details: **Name**, **Phone**, **Email** (+ optional notes).
  6. Click **Confirm Booking** → Performs a final clash check via **Firestore Transaction**; if free, atomically locks the slot and saves the booking as `confirmed`.
  7. Displays **Success / Confirmation Screen** with reference code, service, date/time, and customer details.

- **If the item is a `Product` (Single-Item Checkout for MVP):**
  1. Selected Product summary (Name, `RM` Price).
  2. Choose **Quantity** (auto-calculates total in `RM`).
  3. Enter customer details: **Name**, **Phone**, **Email** (+ optional notes).
  4. Click **Confirm Order** → Saves the order immediately as `confirmed`.
  5. Displays **Success / Confirmation Screen** with reference code and order summary.

> **No online payment in MVP.** (Multi-item cart can be added in a future phase.)

---

## 4. Part 2: Combined Admin Panel (`/admin`)

Protected by **Firebase Auth** (Email & Password login at `/admin/login`). Clean MUI sidebar navigation split into **Portal** and **Website CMS**.

### Module A: Headless CMS (Website Manager)
1. **Brand & Theme Settings (`/admin/cms/theme`)**
   - Company Name
   - Upload Logo
   - Theme Color Pickers: Primary color, Secondary color, Light/Dark background preset — with live preview
   - Contact info & Social links
2. **Header & Footer (`/admin/cms/layout`)**
   - Nav labels, Header CTA button text
   - Footer tagline & copyright text
3. **Home Page Content (`/admin/cms/home`)**
   - Structured form inputs for Hero, About/Highlights, Featured section heading, and Bottom CTA
   - Image upload/replace per fixed image slot
4. **Products / Services Page Content (`/admin/cms/services-page`)**
   - Page banner title, subtitle, and banner image

### Module B: Admin Portal (Operations)
1. **Dashboard (`/admin`)**
   - Summary cards: Today's bookings, Upcoming bookings, Total orders, Active offerings
   - Recent bookings/orders table
2. **Bookings & Orders (`/admin/bookings`)**
   - Searchable & filterable table (filter by Type: `Service`/`Product`, Status: `Confirmed`/`Completed`/`Cancelled`, and Date)
   - Detail modal/drawer showing customer Name, Phone, Email, item, date/time (or quantity), total (`RM`), and notes
   - Actions: Mark **Completed**, **Cancel** (cancelling a Service booking automatically frees up its time slot!)
3. **Products / Services Management (`/admin/offerings`)**
   - Full CRUD (Create, Edit, Toggle Active, Delete)
   - Item configuration form:
     - **Checkbox:** `This is a bookable Service (uses date & time slots)` *(unchecked = Product)*
     - Name, Short Description, Price (`RM`)
     - Duration in minutes *(shown when Service is checked)*
     - Image upload
     - Checkboxes: `Active (show on website)` & `Featured on Home page`
     - Sort Order
4. **Business Hours & Blocked Dates (`/admin/availability`)**
   - Weekly open/close schedule (Mon–Sun) + time slot interval (e.g., every 30 or 60 mins)
   - Add/remove blocked dates (holidays / off days)

---

## 5. Firestore Data Model & Clash Prevention

### Collections
| Collection / Doc Path | Purpose | Key Fields |
|---|---|---|
| `siteConfig/main` | Brand, theme, header, footer, contact | `companyName`, `logoUrl`, `theme: { primary, secondary, mode }`, `header`, `footer`, `contact` |
| `pages/home` | Home page fixed-skeleton content | `hero: { title, subtitle, ctaText, imageUrl }`, `about: { title, body, imageUrl, highlights[] }`, `featuredHeading`, `ctaBanner: { title, body, buttonText }` |
| `pages/services` | Services page banner content | `title`, `subtitle`, `bannerImageUrl` |
| `offerings/{id}` | Services & Products catalog | `isService` (boolean), `name`, `description`, `price`, `durationMinutes`, `imageUrl`, `isActive`, `isFeatured`, `sortOrder`, `createdAt`, `updatedAt` |
| `availability/schedule` | Business operating hours & blocked dates | `slotIntervalMinutes`, `weeklyHours: { mon..sun: { isOpen, openTime, closeTime } }`, `blockedDates: string[]` |
| `bookings/{id}` | Customer bookings & product orders | `referenceCode`, `offeringId`, `offeringName`, `offeringType` (`service`/`product`), `unitPrice`, `quantity`, `totalPrice`, `bookingDate` (`YYYY-MM-DD`), `timeSlot` (`HH:mm`), `customerName`, `customerPhone`, `customerEmail`, `notes`, `status` (`confirmed`/`completed`/`cancelled`), `slotLockId`, `createdAt` |
| `slotLocks/{YYYY-MM-DD_HH-mm}` | Atomic business-wide slot lock | `bookingId`, `offeringId`, `bookingDate`, `timeSlot`, `createdAt` |

### How Schedule Clash Prevention Works
- **Whole-Business Slot Lock ID:** `slotLocks/{YYYY-MM-DD}_{HH-mm}` (e.g. `2026-12-15_10-00`).
- **Live Filtering + Refresh Button:** Selecting a date (or clicking the **Check / Refresh Availability** button on the form) fetches `slotLocks` for that date and disables all taken time slots.
- **Final Atomic Check on Confirm:** Clicking **Confirm Booking** runs a Firestore Transaction verifying `slotLocks/{YYYY-MM-DD}_{HH-mm}` does not exist before writing both the lock and the booking (`status: 'confirmed'`). If two people click simultaneously, the second gets a clean message to pick another slot.
- **Admin Cancel Releases Slot:** Cancelling a Service booking in Admin Portal deletes the corresponding `slotLocks` doc so the slot becomes bookable again.

---

## 6. Image Storage Strategy — Cloudinary (Free Tier)

- **Why Cloudinary:** 100% free forever tier (no credit card, 25 credits/month ≈ 25 GB storage/bandwidth combined), fast global CDN, works seamlessly on Vercel/Netlify/cloud hosting, and lets you reuse **one Cloudinary account across multiple client repos** by setting a different folder per business (e.g., `booking-systems/client-a`).
- **How Admin Uploads Work:**
  1. Admin picks an image file in the CMS or Offerings form (Logo, Hero Banner, About Image, Service/Product Card Image).
  2. Browser uploads directly to Cloudinary via an **Unsigned Upload Preset** (`POST https://api.cloudinary.com/v1_1/{cloudName}/image/upload`).
  3. Cloudinary returns an optimized HTTPS URL (`secure_url`), which we save as a plain string in Cloud Firestore.
  4. *(Optional fallback)* Admin can also paste any image URL directly if needed.

---

## 7. Firebase & Cloudinary Setup Checklist (For You to Prepare)

### A. Firebase Setup (Spark Free Plan — Only 2 Services)
1. **Authentication** → Sign-in method → Enable **Email/Password**
   - Add your admin login account under *Authentication → Users* (e.g., `admin@yourdomain.com`).
2. **Cloud Firestore** → Create database (e.g., `asia-southeast1` Singapore).
3. Go to **Project Settings → General → Your apps → Add Web App (`</>`)** to get your 5 Firebase keys.

### B. Cloudinary Setup (Free Tier — ~2 Minutes)
1. Sign up free at [cloudinary.com](https://cloudinary.com) (no credit card required).
2. From the **Dashboard**, copy your **Cloud Name**.
3. Go to **Settings → Upload → Upload presets → Add upload preset**:
   - **Preset name:** e.g. `booking_cms_unsigned`
   - **Signing Mode:** Select **Unsigned**
   - **Folder (optional):** e.g. `booking-systems/demo` (change per client later!)
   - Click **Save**.

### C. Environment Variables (`.env.local`)

```env
# Firebase (Spark Free Plan)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Cloudinary (Free Tier)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
```

---

## 8. Development Phases

1. **Phase 1 — Project Scaffold & Firebase Setup**
   - Initialize Next.js (App Router, TypeScript) + MUI + Firebase SDK (`firestore` + `auth`)
   - Add `.env.example`, `firestore.rules`, and default fallback/seed data
2. **Phase 2 — Dynamic Theme & Public Website Skeleton**
   - MUI dynamic `ThemeProvider` reading `siteConfig/main`
   - Fixed `Header`, `Footer`, `Home` page, and `Products / Services` page (all prices in `RM`)
3. **Phase 3 — Customer Booking & Order Flow**
   - Service booking modal/drawer with Date & Time Slot filtering + **"Check / Refresh Availability"** button + atomic clash check on submit
   - Product single-item quantity checkout + Confirmation screen
4. **Phase 4 — Combined Admin Panel (Auth + CMS + Portal)**
   - Firebase Auth login & protected `/admin` shell
   - Headless CMS editors (Theme, Logo, Header/Footer, Home & Services pages, Image upload)
   - Admin Portal (Dashboard, Offerings CRUD with Service/Product checkbox, Bookings manager with Cancel/Complete, Business Hours & Blocked Dates)
5. **Phase 5 — Polish & White-Label Handoff**
   - Mobile responsiveness, error/loading states, and `README.md` setup guide for cloning to new clients.
