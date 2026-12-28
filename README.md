# EcoLoop — Web Client

Next.js 15 (App Router) and TypeScript frontend for **EcoLoop**, a Smart Waste Collection & Recycling Platform connecting **Customers**, **Operators**, and **Admins** in a transparent circular workflow.

## Key Features
- **Public Experience**: Greenery hero showcase, live MongoDB Waste Categories & Services catalog, 5-step process overview, recycling awareness guide, interactive fee/CO₂ estimator, and FAQ.
- **Authentication & RBAC**: Better Auth (Email/Password & Google OAuth) with JWT/JWKS integration and strictly protected dashboards per role. Public registration creates **Customer** accounts only; **Operator** accounts are provisioned by **Admin**.
- **Customer Portal**: Overview KPIs, multi-step pickup request wizard, tracking timeline, pre-collection cancellation, Stripe Checkout payment & verification, receipt history, and profile management.
- **Operator Portal**: Assigned pickup management, scheduling, actual weight recording with proof uploads, recycling sorting split validation, and analytics charts.
- **Admin Portal**: Platform KPIs and MongoDB aggregation charts (Recharts), CRUD for Categories, Areas, Recycling Centers, and Operators, request approval/assignment/rejection, and payment audit log.
- **Authenticated AI Assistant**: Floating **EcoBot** assistant accessible exclusively to signed-in users.

## Tech Stack
Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Radix/ShadCN UI · Better Auth · React Hook Form & Zod · Recharts · Framer Motion

## Quick Start
```bash
npm install
cp .env.example .env.local   # Fill in your environment variables
npm run dev                  # Start on http://localhost:3000
npm run lint                 # Run ESLint
npm run build                # Production build
```

## Required Environment Variables
See `.env.example` for the full list (`NEXT_PUBLIC_API_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `MONGODB_DB_NAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, and optional `NEXT_PUBLIC_HERO_VIDEO_URL`). Never commit `.env` files to version control.
