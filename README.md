## Personal Financial Goal Tracking System

This repository contains a production-oriented full-stack implementation:

- Backend: Spring Boot + MongoDB + JWT auth (access + refresh rotation) + analytics + goal reminders via Expo push
- Web frontend: React (dashboard, transactions, goals, profile)
- Mobile frontend: React Native (Expo) app with the same flows + Expo push token registration

### Prerequisites

- Java 17+ (recommended) and Maven
- Node.js 18+ (for web/mobile builds)
- MongoDB (or use Docker)

### Local run (development)

1. Start MongoDB:
   - `docker compose up -d`

2. Backend (Spring Boot):
   - Go to `services/api`
   - Copy env: `services/api/.env.example` -> `.env` (or export env vars in your terminal)
   - Run: `mvn spring-boot:run`
   - Swagger/OpenAPI: `http://localhost:8080/api-docs`

3. Web (React):
   - `apps/web`
   - Copy env: `apps/web/.env.example` -> `.env`
   - Run from repo root:
     - `npm install`
     - `npm run start:web`
   - Web runs at `http://localhost:5173`

4. Mobile (Expo):
   - `apps/mobile`
   - Copy env: `apps/mobile/.env.example` -> `.env`
   - Run from repo root:
     - `npm install`
     - `npm run start:mobile`
   - Open Expo URL on your phone.

### Default API endpoints
- Auth: `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`
- Transactions: `POST/GET/PATCH/DELETE /api/transactions`
- Goals: `POST/GET/PATCH/DELETE /api/goals`, `POST /api/goals/:id/contributions`
- Analytics: `GET /api/analytics/monthly?month=YYYY-MM`, `GET /api/analytics/summary?startDate=&endDate=`
- Insights: `GET /api/insights`
- Reminders: `POST /api/notifications/device-token` and background scheduler dispatches goal reminders

### MongoDB schema (collections)
- `users`
  - `email` (unique), `name`, `passwordHash`, `createdAt`, `updatedAt`
- `transactions`
  - `userId`, `type` (`INCOME | EXPENSE | SAVINGS`), `amount` (positive), `category`, `date`, `goalId` (nullable), `createdAt`
- `goals`
  - `userId`, `title`, `targetAmount`, `savedAmount`, `deadline`, `createdAt`, `updatedAt`
- `refresh_tokens`
  - `id` (refresh token id), `userId`, `expiresAt`, `revokedAt`, `createdAt`
- `user_devices`
  - `userId`, `expoPushToken` (unique per device token), `platform`, `createdAt`, `lastSeenAt`
- `reminder_events`
  - `userId`, `goalId`, `sendAt`, `status` (`PENDING | SENT | FAILED`), `errorMessage` (optional), `createdAt`

### Notes

- Access tokens are sent in `Authorization: Bearer <token>`
- Refresh tokens are rotated on each use; only their random ID (`jti`) is stored server-side (not the token itself) as a revocation/replay-detection handle

### Mobile networking gotcha
`http://localhost:8080` in `apps/mobile/.env` only works when running the Expo web target or an iOS simulator on the same Mac as the API.
- **Android emulator**: use `http://10.0.2.2:8080` instead of `localhost`.
- **Physical device (Expo Go)**: use your computer's LAN IP, e.g. `http://192.168.1.23:8080`, and make sure your phone is on the same network and your firewall allows inbound on port 8080.

### Placeholder assets
`apps/mobile/assets/{icon,adaptive-icon,splash,favicon}.png` are auto-generated placeholders (plain blue circle mark) so Expo has something to bundle. Swap them for real branding before shipping to the App Store / Play Store.


