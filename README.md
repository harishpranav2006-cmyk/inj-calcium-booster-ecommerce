# INJ Calcium Booster — Next.js storefront

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS v4 and project design tokens
- Self-hosted Manrope fonts (licensed font files already in public/fonts)
- GSAP + ScrollTrigger for restrained reveal motion
- Lenis for smooth desktop scrolling, disabled for users who prefer reduced motion
- Prisma 7 schema for the intended PostgreSQL model

## Run locally
1. Install Node.js 24.11+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Run `npm run dev`.
5. Open http://localhost:3000.

The pre-launch storefront is dynamic: product availability is read from `/api/product`, account and cart state from `/api/me`, the guest/member cart uses the existing cart API, and feedback submits to `/api/contact`.

## Important production limitations
The current authentication/order API is retained through an App Router compatibility handler so existing account, guest-cart, checkout-preview and admin flows keep working. Its current database is SQLite under `/tmp` on Vercel and is **not durable across serverless instances or redeployments**. Do not use it for real customer accounts or orders.

The Prisma/PostgreSQL schema is included as the migration foundation, but no production `DATABASE_URL` has been supplied and no migration is applied. Before launch, implement/use the PostgreSQL-backed repository and apply reviewed migrations.

Razorpay is intentionally not enabled. No payment capture is claimed. Product claims, ingredients, nutrition values, serving directions, warnings, price, stock, legal/support pages and courier terms remain subject to owner approval. Feedback is captured as an enquiry and is not displayed as a customer review automatically.

## Deployment
- Vercel should detect Next.js from `package.json`.
- Set Node.js 24.x or 26.x.
- Add a managed PostgreSQL `DATABASE_URL` after provisioning/backups are confirmed.
- Add transactional email and Razorpay credentials only after approval.
- Use a staging deployment and complete the QA list in the project handoff before enabling checkout.
