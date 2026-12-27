# EcoLoop — Frontend Web Application (`client`)

Next.js 15 (App Router) + TypeScript frontend for **EcoLoop — Smart Waste Collection & Recycling Platform**, featuring an editorial eco-tech UI, Better Auth (Email/Password + Google OAuth + JWT/JWKS), role-secured portals for **Customers**, **Operators**, and **Admins**, Recharts analytics, Stripe Checkout verification, and the floating **EcoBot** Gemini AI assistant.

## Tech Stack
- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, ShadCN/Radix UI primitives, Framer Motion, Lucide Icons, Sonner Toasts
- **Authentication**: Better Auth + MongoDB Adapter + JWT/JWKS plugin + Google OAuth
- **Forms & Validation**: React Hook Form + Zod
- **Charts**: Recharts

## Demo Credentials (Seeded via `server` `npm run seed`)
| Role | Email | Password | Dashboard Route |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@ecoloop.com` | *(your `ADMIN_PASSWORD` in `server/.env`, default `Admin@123456`)* | `/admin/dashboard` |
| **Operator** | `operator@ecoloop.com` | `Operator@123456` | `/operator/dashboard` |
| **Customer** | `customer@ecoloop.com` | `Customer@123456` | `/dashboard` |

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (or `.env.local`) and fill in:
   - `NEXT_PUBLIC_APP_URL=http://localhost:3000`
   - `NEXT_PUBLIC_API_URL=http://localhost:8000`
   - `BETTER_AUTH_SECRET=<32+ character random secret>`
   - `BETTER_AUTH_URL=http://localhost:3000`
   - `MONGODB_URI` & `MONGODB_DB_NAME=ecoloop` *(must point to the same MongoDB database as `server`)*
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
3. Start development server (`http://localhost:3000`):
   ```bash
   npm run dev
   ```
4. Lint & build verification:
   ```bash
   npm run lint
   npm run build
   ```

## Vercel Deployment (`EcoLoop-Frontend`)
1. Deploy `EcoLoop-Backend` on Vercel first and copy its live URL (e.g. `https://ecoloop-backend.vercel.app`).
2. Import `EcoLoop-Frontend` (`https://github.com/imranonweb/EcoLoop-Frontend.git`) in Vercel.
3. Configure Environment Variables in Vercel:
   - `NEXT_PUBLIC_APP_URL=https://your-frontend.vercel.app`
   - `BETTER_AUTH_URL=https://your-frontend.vercel.app`
   - `NEXT_PUBLIC_API_URL=https://your-backend.vercel.app`
   - `BETTER_AUTH_SECRET=<your 32+ char secret>`
   - `MONGODB_URI` & `MONGODB_DB_NAME=ecoloop`
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
4. In **Google Cloud Console → OAuth 2.0 Client**:
   - Add `https://your-frontend.vercel.app` to **Authorized JavaScript origins**
   - Add `https://your-frontend.vercel.app/api/auth/callback/google` to **Authorized redirect URIs**
5. Update `CLIENT_URL=https://your-frontend.vercel.app` in your **Backend** Vercel project settings and redeploy the backend so CORS, Stripe redirect URLs, and JWKS verification point to your live frontend domain.
