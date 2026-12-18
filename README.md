# Raheela Homeopathic Clinic — Website

Next.js 16 + React 19 + TypeScript + Three.js + MySQL (mysql2).

## Features
- 3D hero (floating leaves + rotating leaf sphere, mouse parallax)
- Doctor appointment booking with fixed time slots (Mon–Sat 9–1 & 4–8, Sunday closed);
  booked slots are disabled; WhatsApp confirmation/fallback
- Medicine shop with cart, Cash on Delivery or clinic pickup, WhatsApp confirmation/fallback
- Admin backend at `/admin` — appointments, orders, medicines, patients
- SEO metadata + MedicalClinic JSON-LD, Google Maps embed

## Run locally
```bash
npm install
npm run dev
```
Without DB env vars the site still works: medicines come from the seed list and
appointment/order forms fall back to WhatsApp.

## Database (MySQL)
Create a MySQL database (e.g. on Hostinger, remote access Any IP for Vercel) and set:
`MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`.
Tables (`appointments`, `medicines`, `orders`, `order_items`) are auto-created and
medicines are seeded on first use.

## Admin
- URL: `/admin`
- Default password: `clinic2026` — **change it before going live** by setting
  `ADMIN_PASSWORD_HASH` (SHA-256 hex of the new password) in env vars.
