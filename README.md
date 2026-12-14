# Booking System + Company Website (White-Label Template)

A ready-to-clone single-business **Booking System + Company Website** built with **Next.js (App Router)**, **Material UI (MUI)**, **Firebase (Auth + Cloud Firestore)**, and **Cloudinary (Free Tier)**.

## What's Included

- **Public-Facing Website (`/`, `/services`)**
  - Fixed-skeleton **Home** and **Services & Products** pages with shared Header & Footer.
  - Dynamic **Material UI Theme** driven by your CMS colors, logo, text, and images.
  - Guest booking/ordering flow (Name, Phone, Email — no login required, all prices in **RM**).
  - **Services:** Date & time-slot picker with whole-business clash prevention, a **Refresh Date / Time** button, instant confirmation, and atomic Firestore slot locks.
  - **Products:** Simple quantity checkout with instant confirmation screen.
- **Combined Admin Panel (`/admin`)**
  - **Admin Portal:** Dashboard, Bookings & Orders manager (cancelling a service booking frees its time slot), Services & Products CRUD (checkbox to toggle Bookable Service vs Product), and Business Hours / Blocked Dates.
  - **Headless CMS:** Brand, Logo & Theme colors (with 6 presets & live preview), Home page fixed-section copy & images, and Services page banner copy & image.
- **Instant Local Demo Mode:** Works right away before you paste Firebase or Cloudinary keys (persists in browser storage), then automatically switches to live Firebase + Cloudinary once `.env.local` is configured.

---

## Quick Start (Local Demo Mode)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public website, or [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Panel.

---

## Going Live with Firebase + Cloudinary (100% Free Tier)

### 1. Copy environment template
```bash
cp .env.example .env.local
```

### 2. Set up Firebase (Spark Free Plan — Auth + Firestore only)
1. Create a new project in [Firebase Console](https://console.firebase.google.com).
2. Enable **Authentication → Email/Password**, then add your admin user under **Users**.
3. Enable **Cloud Firestore** (choose closest region, e.g., `asia-southeast1`).
4. Paste the security rules from `firestore.rules` into **Firestore → Rules** and click **Publish**.
5. Go to **Project Settings → Your apps → Add Web App (`</>`)** and paste the 5 `NEXT_PUBLIC_FIREBASE_*` keys into `.env.local`.

### 3. Set up Cloudinary (Free Tier)
1. Sign up free at [cloudinary.com](https://cloudinary.com) (no credit card required).
2. Copy your **Cloud Name** from the Dashboard.
3. Go to **Settings → Upload → Upload presets → Add upload preset**:
   - **Signing Mode:** `Unsigned`
   - **Folder (optional):** e.g. `booking-systems/client-name`
   - Save and copy the **Preset Name**.
4. Fill in `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`, and `NEXT_PUBLIC_CLOUDINARY_FOLDER` in `.env.local`.

### 4. Optional: One-Click "Demo Admin Panel" Button (For Showcase Deployments)
If you want visitors on a public demo site to enter `/admin` with one click:
1. Create a dedicated demo user in **Firebase Console → Authentication → Users** (e.g. `demo@yourdomain.com`).
2. Add `NEXT_PUBLIC_DEMO_ADMIN_EMAIL` and `NEXT_PUBLIC_DEMO_ADMIN_PASSWORD` in `.env.local` (and Vercel Environment Variables).
3. A **Demo Admin Panel** button will automatically appear on `/admin/login`. *(Leave these blank on real client deployments so the button stays hidden!)*

### 5. Seed Initial Sample Data
1. Restart `npm run dev` and log in at `/admin/login` using the Firebase Auth email/password you created.
2. On the Dashboard, click **Seed Default Data** once to populate starter CMS content, theme colors, business hours, and sample items in Firestore.

---

## Cloning for a New Client Business

1. Copy/clone this repository into a new client folder/repo.
2. Create a new Firebase project (Auth + Firestore + `firestore.rules`).
3. Update `.env.local` with the client's Firebase keys and a new `NEXT_PUBLIC_CLOUDINARY_FOLDER` (you can reuse one Cloudinary account across clients).
4. Deploy (e.g., Vercel) and let the client customize their logo, colors, text, and offerings from `/admin`!
