# INJ Exports — local website and commerce demo

## Start on Windows
Open this folder in VS Code, open its terminal, and run `npm start`. Visit http://localhost:4173. Node 24+ is required; there are no external dependencies.

The project is a local-only demonstration using Node's HTTP server and SQLite. It preserves the source document's workflows while avoiding unconfirmed external service requirements. The server binds to loopback. All prices, stock and orders are demonstrative. Do not expose it publicly. Use test identities, not real customer data.

### Staff
Create a staff user in the terminal before opening the staff link:
`node server.mjs --create-admin staff@example.test "ChooseYourOwnLongPassword123!" admin`
Use role `operations` for restricted order/fulfilment permissions. Admin and customer sessions have separate cookies. Do not use the example password for a real account.

### Verification and password reset
Open the link printed in the running server terminal. These are local development emails only. No real email is sent. Tokens expire after 30 minutes, are stored hashed, and are single-use. The SQLite file is created in data/ and excluded from source backup.

### Implemented
- Responsive green/gold corporate site, four divisions, founder profile, original logo, contact enquiry, FAQ and launch notices.
- Single product demo, guest cart, account cart merge, server-calculated order totals, checkout, inventory reservations and order reference.
- Customer account signup, verification, login/logout, password reset, profile, address edit/removal and order history.
- Staff dashboard, separate role boundary, stock/price configuration, order status transitions, cancellation restocking, CSV reports and audit trail, customer and inquiry viewing restricted to admin.
- Scrypt-password hashing with unique salts, hashed expiring session and token IDs, HttpOnly SameSite cookies, origin validation, parameterized SQL, CSP and endpoint rate limits. HTTPS/Secure cookies and production security review are mandatory for public hosting.

### Launch gate — not yet production ready
The supplied plan specifies Next.js/TypeScript/Tailwind, PostgreSQL/Prisma and PM2. The demo uses dependency-free Node/SQLite to run immediately; migrate to the approved production stack if required. No live payment integration, shipping integration, transactional email, MFA, production TLS, cloud deployment, full backups, legal policies, real inventory/tax, product content approval, guest lookup, default saved address, advanced staff management, verified webhook processing or comprehensive security review is complete. No actual regulatory approval claimed. The supplied GST certificate lists Bahubali Textiles, and food registration lists Oviya Fast Foods & Food Supplements as food vending agencies; confirm the INJ seller identity and scope before public release. Nutrition sheets provided by owner are not verified and omitted from public content pending approval. Original documents are never served publicly.

### Design tokens
Forest #123B2A, dark #0B2C20, green #1F5A3D, leaf #5D9B62, soft green #DCEEDB, off-white #F7F8F2, gold #C7A35C, gold light #EBD297, charcoal #202820. Georgia headings and Segoe UI body. Responsive 360px+.

### Tests
`npm run check` checks script syntax. `npm test` runs isolated API integration tests; live user data is not touched.

Original founder and logo assets are intentionally excluded from Git. Copy the approved logo.webp and founder.webp into public/images/ from the local website folder before running.

Optional local assets: brand.webp in public/images; benefits.webp, nutrition-en.webp and nutrition-ta.webp in data/review-images (admin-only draft gallery).

Product photo assets: copy the approved product-light.webp and product-dark.webp into public/images from the local website folder. The original packaging images are intentionally excluded from Git.

Product animation: copy product-motion.webm from the local public/images folder. It is derived from supplied product photos and is not tracked in Git.
