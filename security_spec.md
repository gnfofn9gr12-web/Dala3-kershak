# Dalaa Kershak — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Any unmatched path is strictly denied for all reads and writes.
2. **Admin-Only Catalog & Config Writes**: Only verified admins (`request.auth != null && request.auth.token.email_verified == true` matching the bootstrapped owner email or `/admins/{uid}`) may create, update, or delete `/categories`, `/products`, `/offers`, `/storefront/settings`, `/storefront/about`, or `/admins`.
3. **Strict PII Isolation**: `/orders` and `/messages` contain customer PII (`phone`, `address`, `customerName`). Reads (`get`, `list`) are strictly restricted to `isAdmin()`. Public customers may only `create` validated records with `createdAt == request.time`.
4. **Order Integrity**: Public order creation MUST start with `status == 'new'`, `paymentMethod == 'cash_on_delivery'`, bounded `items` array (`1..50`), and immutable `createdAt` & `orderNumber`. Only admins can update order `status`.
5. **Review Integrity**: Public review creation MUST pass strict string size bounds, integer rating `1..5`, and `createdAt == request.time`.
6. **Path ID & Payload Guarding**: All single-document operations enforce `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) and strict `hasAll` / `hasOnly` key allowlists with string/array size caps.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unauthenticated Price Tampering**: Anonymous client updates `/products/prod-kebab` price to `1`.
2. **Unverified Admin Email Spoofing**: Authenticated user with `email: 'gnfofn9gr12@gmail.com'` and `email_verified: false` tries to update `/storefront/settings`.
3. **Self-Assigned Admin Privilege Escalation**: Authenticated non-admin user tries to create `/admins/{uid}` with `{ role: 'admin', email: 'attacker@example.com' }`.
4. **PII Scraping on Orders**: Unauthenticated or non-admin authenticated user attempts `list` or `get` on `/orders`.
5. **PII Scraping on Contact Messages**: Non-admin user attempts `list` or `get` on `/messages`.
6. **Order Status Shortcutting on Create**: Customer submits a new order with `status: 'completed'` instead of `'new'`.
7. **Shadow Field Injection on Review**: Customer creates a review containing an extra ghost field `{ isAdminApproved: true }`.
8. **Timestamp Forgery on Review/Order**: Customer submits `createdAt` with a client-forged past timestamp instead of server `request.time`.
9. **Rating Out-of-Range Poisoning**: Customer creates a review with `rating: 99` or `rating: 0`.
10. **Denial-of-Wallet Oversized String**: Customer submits a contact message with a 50KB `message` string or a 2KB document ID.
11. **Unbounded Array Bomb on Order**: Customer submits an order with 200 items (`items.size() > 50`) or an empty `items: []`.
12. **Immutable Order Field Tampering**: Admin attempts to mutate `createdAt` or `orderNumber` on an existing order during a status update.
