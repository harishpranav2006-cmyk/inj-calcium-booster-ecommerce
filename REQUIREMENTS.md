# INJ Exports — requirements and implementation checklist

Source: INJ_Calcium_Booster_Complete_Project_Plan_v2.docx, supplied company introduction, logo and founder photo (December 2026).

## Local acceptance
- Corporate site: all four divisions, founder profile, vision, mission, values, official brand palette, responsive navigation, original media — implemented.
- Store: demo product listing, cart quantity, guest checkout and server-calculated totals — implemented; final pack photography, verified content, actual commercial terms pending.
- Account: signup, terminal verification, login/logout, password reset, address CRUD, profile, history — implemented.
- Admin: separate session, role-restricted dashboard, orders, inventory adjustments and audit, CSV export, enquiries, customers — implemented at basic demo scope.
- QA: syntax checks and isolated integration test (registration, token single-use, login, cart merge, address, role boundary, guest order, price tampering, stock, refund/cancel state, reset and static assets).
- Production stack: Next.js, TypeScript, Tailwind, PostgreSQL, Prisma and PM2 are recommended by the Word plan; local proof-of-concept uses Node 24 and SQLite. No Figma deliverable or deployed hosting in this version.

## Inputs before real launch
1. Confirm legal seller business identity and registration scope; documents supplied name two separate trade names, not INJ Exports. Confirm trademark rights before displaying registered marks commercially.
2. Confirm product category, approved label, ingredient declaration, lab-verified nutrition facts, warnings and directions. Do not publish provisional nutritional benefit claims.
3. Actual packaging, SKU and pack sizes, verified price, tax and stock.
4. Support email, phone, grievance contact and legally reviewed policies.
5. Payment provider configuration, webhooks and verification, refunds, checkout security review.
6. Email verification and recovery provider; courier, shipping fees, PIN coverage.
7. Production infrastructure, TLS, database availability, backups/restoration, security/MFA, monitoring and deployment approval.

No actual approval, payment, sale or shipment is represented in this local project.

## Additional implementation
- Explicit account menu and password-change security page; mobile purchase action; company graphic and private admin draft review gallery.
- Original images are kept local; uploaded claims and preparation sheets require regulatory/product approval before public display.

- Original company logo in global header; redesigned customer and staff authentication; password visibility control; default saved address selection and account seeding for isolated demos.

- Customer and administrator workspaces use separate role-aware side navigation; functional order search, fulfilment, inventory, reporting, enquiries, audit and private media sections. Staff onboarding/MFA and live integration settings remain pending.

- Single-product pack options with draft/published status, add/edit forms, independent stock and price, multi-line shopping bag and order snapshots; cancellation restores each pack quantity. No live payment or commercial order enabled.

- Staff-only CRM sidebar. Signed-in customers retain public storefront navigation, return to shopping after login, resume checkout when signing in from checkout, and access their order history through My Orders in the header.

- Local account activation accessible from successful signup or correct password for an inactive account. Restricted to unproxied loopback non-production requests; actual email ownership verification remains required before production. Profile view uses non-editable display elements.

- Review checklist: FAQ removed from header; product photos and hero video; all four interactive divisions; Discover Calcium Booster modal; no homepage philosophy section; illustrative preparation graphics pending approved directions; protected pro forma invoice downloads after checkout, in customer history and staff orders. Real payment, seller tax details and final label approval remain pending.
