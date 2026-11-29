# Harbor & House · Hotel Reservation System

A Nuxt 4 starter for a hotel reservation experience with customer, administration, front desk, housekeeping, and system administration areas.

## Requirements

- Node.js 20 or newer
- npm

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local URL shown by Nuxt (usually `http://localhost:3000`). The API base is optional; set `NUXT_PUBLIC_API_BASE` in `.env` when a backend is available.

## Project structure

Nuxt uses `app/pages` for file-based routes, `app/layouts` for page shells, and `app/components` for reusable UI. Feature areas are grouped by role. `app/services` contains backend integration points, `app/stores` uses Nuxt state, and `app/composables` and `app/utils` hold shared helpers.

The pages are starter screens with empty states. Connect them to backend data and complete each workflow as the API becomes available.

## Main routes

- `/` – redirects to the customer home page
- `/customer/home` – hotel landing page
- `/customer/room-list` – room browsing
- `/auth/login` – sign in
- `/admin/dashboard` – administration
- `/frontdesk/dashboard` – front desk
- `/housekeeping/dashboard` – housekeeping
- `/superadmin/dashboard` – system administration

## Commands

```bash
npm run dev       # Start local development
npm run build     # Build for production
npm run generate  # Generate a static site
npm run preview   # Preview a production build
```
