# EcoLoop — Smart Waste Collection & Recycling Platform (Frontend)

Modern Next.js 15 (App Router) and TypeScript web client for **EcoLoop**, a role-based Smart Waste Collection & Recycling Platform connecting **Customers**, **Operators**, and **Admins** in a transparent circular workflow.

---

## Core Features

### Public Experience
- **4-Slide Full-Screen Hero Carousel**: Responsive `100svh` touch-swipeable and keyboard-accessible carousel showcasing doorstep e-waste pickup, home sorting, scrap metal collection, and operations management, paired with a merged transparent live-metrics strip.
- **Animated Brand Identity**: Pure vector **`ecoloop`** wordmark with a shining, swaying leaf emblem, matching raindrop ripple loading state, and mobile radial raindrop hamburger menu.
- **Dynamic Waste Catalog**: Real-time MongoDB-backed waste categories with per-kilogram pricing, item examples, detail modals, and search/sorting.
- **Interactive Fee & CO₂ Estimator**: Live kilogram stepper calculating estimated collection cost and CO₂e savings from active category rates.
- **Responsive Design**: Optimized for mobile, tablet, and desktop with zero horizontal overflow and automatic AVIF/WebP image resizing via `next/image`.

### Authentication & Role-Based Access Control (RBAC)
- Powered by **Better Auth** (Email/Password + Google OAuth) backed by MongoDB and JWKS JWT signing.
- Strict three-role architecture (`customer`, `operator`, `admin`):
  - Public registration creates **Customer** accounts only.
  - **Operator** accounts are provisioned exclusively by **Admin**.
- Server-enforced route guards redirect unauthenticated requests to `/unauthorized` and mismatched roles to `/access-denied`.

### Role Dashboards
- **Customer Dashboard (`/dashboard`)**: KPI summary cards, 5-step multi-category pickup request form with optional image uploads, request search/filter/sort, live status timeline, pre-collection cancellation, Stripe Checkout payment & verification, receipt history, and profile editing.
- **Operator Dashboard (`/operator/dashboard`)**: Assigned pickup analytics and charts, pickup scheduling, doorstep actual-weight recording with collection proof upload, backend-computed final fee confirmation, waste sorting split (`Recyclable + Non-Recyclable = Actual Weight`) with facility assignment, and completion workflow.
- **Admin Dashboard (`/admin/dashboard`)**: 9 live KPI cards and Recharts analytics powered by MongoDB aggregation pipelines, full CRUD for Waste Categories, Service Areas, Recycling Centers, and Operators (with safe deactivation for referenced records), request approval/assignment/rejection/reassignment, and payment audit log.

### Authenticated AI Assistant & Notifications
- **EcoBot**: Draggable floating chat launcher with raindrop bloom animation, Markdown formatting, loading/retry states, and live Gemini responses for signed-in users (plus offline quick FAQs for guests).
- **In-App Notifications**: MongoDB-backed notification bell with unread counts and read tracking across all collection lifecycle events.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 15 (App Router) · React 19 · TypeScript |
| Styling & Motion | Tailwind CSS v4 · Radix / ShadCN UI · Framer Motion · Lucide Icons |
| Authentication | Better Auth (Email/Password, Google OAuth, JWT/JWKS) |
| Forms & Validation | React Hook Form · Zod |
| Data Visualization | Recharts (lazy-loaded via `next/dynamic`) |
| Payments & Media | Stripe Checkout · Cloudinary (via Express API) |

---

## Project Structure

```text
client/
├── public/
│   ├── images/                 # Optimized desktop & mobile Hero carousel assets
│   └── favicon-*.png           # PNG favicon fallbacks
└── src/
    ├── app/
    │   ├── (auth)/             # /login, /register
    │   ├── (public)/           # /, /about, /services, /waste-categories, /privacy, /terms
    │   ├── api/auth/[...all]/  # Better Auth catch-all handler
    │   ├── dashboard/          # Customer portal & Stripe payment result routes
    │   ├── operator/           # Operator portal (requests, details, recycling)
    │   ├── admin/              # Admin portal (CRUD, queue, payments, analytics)
    │   ├── loading.tsx         # Raindrop ripple loading state
    │   ├── not-found.tsx       # Custom 404 page
    │   ├── error.tsx           # Custom 500 error boundary
    │   ├── unauthorized/       # Custom 401 page
    │   └── access-denied/      # Custom 403 page
    ├── components/
    │   ├── chatbot/            # EcoBot, EcoBotLoader, ChatMarkdown
    │   ├── dashboards/         # Role dashboard clients + lazy Recharts panels
    │   ├── home/               # HeroSection, DynamicCategoriesSection, HowItWorks, etc.
    │   ├── layout/             # Navbar, Footer, DashboardShell
    │   └── shared/             # BrandLogo, BrandLoader, ImageUpload, NotificationBell, etc.
    ├── lib/                    # auth, auth-client, api, public-api, validators, utils
    └── types/                  # Shared TypeScript interfaces
```

---

## Local Development Setup

### Prerequisites
- Node.js 20+
- Running instance of the **EcoLoop Backend API**
- MongoDB Atlas (or local MongoDB) database

### Installation & Commands
```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (never commit .env files)
cp .env.example .env.local

# 3. Start development server on http://localhost:3000
npm run dev
```

### Quality & Build Scripts
```bash
npm run lint       # Run ESLint
npx tsc --noEmit   # Run TypeScript type checker
npm run build      # Build production bundle
npm run start      # Run production server
```

---

## Environment Variables

Configure these keys in `.env.local` (or your Vercel project settings). Refer to `.env.example` for template formatting — **never commit real credentials or secrets**.

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of the Express backend API |
| `BETTER_AUTH_URL` | Yes | Public base URL of this frontend application |
| `BETTER_AUTH_SECRET` | Yes | High-entropy random secret (32+ characters) for session signing |
| `MONGODB_URI` | Yes | MongoDB connection URI shared with the backend |
| `MONGODB_DB_NAME` | Yes | Target database name (e.g., `ecoloop`) |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth Client ID for social sign-in |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth Client Secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key |

---

## Deployment Notes (Vercel)
1. Import the frontend repository into Vercel with Root Directory set to the project root.
2. Add all required environment variables above in **Project Settings → Environment Variables** (`BETTER_AUTH_URL` set to your deployed Vercel domain).
3. Add your deployed frontend domain to the backend's `CLIENT_URL` environment variable (comma-separated) and to Google OAuth Authorized Redirect URIs (`<BETTER_AUTH_URL>/api/auth/callback/google`).
