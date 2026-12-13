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
<<<<<<< Updated upstream

# Hotel Room Reservation System — Frontend

Frontend web application for the Hotel Room Reservation System, built with **Nuxt 4**, **Vue 3**, **TypeScript**, **Tailwind CSS**, and **Pinia**.

---

## Tech Stack

- **Framework:** Nuxt 4 / Vue 3 (Composition API, `<script setup>`)
- **Language:** TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **State Management:** Pinia (`@pinia/nuxt`)
- **HTTP Client:** Axios (`app/services/api.ts`)
- **Icons:** `@nuxt/icon`

---

## Getting Started

### 1. Install Dependencies

```bash
npm install


app/
├── services/
│   └── api.ts               # Canonical singleton Axios client (useApi) & auth session bridge
├── types/
│   └── api.ts               # Shared response, error, Axios config, and auth session contracts
└── utils/
    └── normalizeApiError.ts # Centralized HTTP, timeout, network, and validation error normalizer

## Shared HTTP Client & Error Contract

All network requests in the frontend are routed through a single shared Axios client (`app/services/api.ts`) paired with a centralized error normalizer (`app/utils/normalizeApiError.ts`) and strict TypeScript contracts (`app/types/api.ts`).

---

### 1. Client Architecture & Lifecycle (`useApi`)

- **Singleton Instance:** `useApi()` initializes and caches one `AxiosInstance` so interceptors and default headers are never duplicated across requests.
- **Base URL Normalization (`/api/v1`):** `resolveBaseUrl()` reads `NUXT_PUBLIC_API_BASE` from runtime config, strips trailing slashes, and ensures `/api/v1` is always appended once (falling back to `/api/v1` if unset).
- **Timeout & Headers:** Configured once with `timeout: 15000` (15 seconds), `Content-Type: application/json`, and `Accept: application/json`.
- **Credential Policy (`withCredentials`):** Controlled in one place via `NUXT_PUBLIC_API_WITH_CREDENTIALS` (`false` by default for `Authorization: Bearer` tokens; set to `true` only if backend switches to HttpOnly cookie sessions).

---

### 2. Custom Request Flags

The shared client extends Axios's `AxiosRequestConfig` and `InternalAxiosRequestConfig` with two per-request flags:

| Flag | Type | Default | Behavior |
| :--- | :--- | :--- | :--- |
| `skipAuth` | `boolean` | `false` | Skips reading the access token and explicitly removes `Authorization` from the outgoing request headers (use for public endpoints). |
| `skipAuthHandling` | `boolean` | `false` | Bypasses the global `401 Unauthorized` session-expiry callback in the response interceptor (use for `/auth/login`, `/auth/register`, or token refresh routes). |

#### Usage Examples

```typescript
import { useApi } from '~/services/api'
import type { ApiResponse } from '~/types/api'

const api = useApi()

// 1. Standard authenticated request (attaches Authorization: Bearer <token>)
const { data } = await api.get<ApiResponse<Room[]>>('/rooms')

// 2. Public endpoint (no Authorization header sent)
const { data: publicRooms } = await api.get<ApiResponse<Room[]>>('/rooms/public', {
  skipAuth: true,
})

// 3. Authentication endpoint (no Bearer header + suppresses global 401 redirect)
const { data: authData } = await api.post<ApiResponse<LoginPayload>>(
  '/auth/login',
  { email, password },
  {
    skipAuth: true,
    skipAuthHandling: true,
  }
)
=======
# Shared HTTP Client & API Contract

## Overview
All API requests must use the canonical shared Axios client exported from `app/services/api.ts` (`useApi()` or the thin `apiClient` wrapper). Do not create separate Axios instances or call `$fetch` directly.

## Environment Configuration
Copy `.env.development.example` (or `.env.production.example`) to `.env`. Keep `.env.example` secret-free.

| Variable | Description | Default |
| --- | --- | --- |
| `NUXT_PUBLIC_API_BASE_URL` | Backend base URL including `/api/v1` prefix (no trailing slash) | `http://localhost:8000/api/v1` |
| `NUXT_PUBLIC_API_TIMEOUT` | Request timeout in milliseconds | `15000` |
| `NUXT_PUBLIC_API_WITH_CREDENTIALS` | `true` for HttpOnly cookie auth, `false` for Bearer token auth | `false` |

## Making Requests

```ts
import { apiClient, useApi } from '~/services/api'
import type { ApiResponse } from '~/types/api'

// Option 1: Thin wrapper (returns response.data directly)
const bookings = await apiClient.get<ApiResponse<Booking[]>>('/bookings')

// Public request (skips Authorization header)
const rooms = await apiClient.get<ApiResponse<Room[]>>('/rooms', {
  isPublic: true,
})

// Skip global 401 unauthorized handler (e.g., login screen)
const loginResult = await apiClient.post('/auth/login', payload, {
  isPublic: true,
  skipAuthHandling: true,
})

// Option 2: Direct Axios instance (when you need full AxiosResponse headers/status)
const api = useApi()
const response = await api.get('/bookings')
>>>>>>> Stashed changes
