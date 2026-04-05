# CredStart Backend (Node + Express + Prisma + PostgreSQL)

## What it provides
- OTP auth (numeric 4-digit) with JWT sessions.
- Student auto-enroll on first successful OTP (credits preset).
- Endpoints matching the mobile app:
  - `POST /auth/request-otp`
  - `POST /auth/verify-otp`
  - `GET /auth/me`
  - `GET /snapshot` (dailyMenu, orders, students, nextOrderNum)
  - `GET /menu/daily`
  - `POST /admin/menu/daily` (admin)
  - `DELETE /admin/menu/daily/:id` (admin)
  - `GET /orders`
  - `POST /orders` (student)
  - `PATCH /orders/:orderId/status` (admin)
  - `GET /admin/students` (admin)
- Prisma models: Student, Order (with JSON items), MenuItem, Counter (for order numbers).
- Seed data: fixed menu, sample students, sample order, daily specials.

## Setup steps
1) Install deps
```bash
cd backend
npm install
```

2) Configure env
- Copy `.env.example` to `.env` and set values:
  - `DATABASE_URL` (Postgres connection string)
  - `JWT_SECRET` (any long random string)
  - `ADMIN_EMAILS` (comma-separated admin emails; leave blank to allow any admin login)
  - `DEFAULT_STUDENT_CREDITS` (starting credits for new students)
  - `PORT` (optional, default 4000)

3) Run migrations and seed
```bash
npx prisma migrate dev --name init
npx prisma db seed
```
(Or `npm run prisma:migrate` then `npm run prisma:seed`.)

4) Start the API
```bash
npm run dev   # hot reload
# or
npm run build && npm start
```

5) Point the app to this API
- In project root `.env`, set `EXPO_PUBLIC_API_BASE_URL=http://localhost:4000` (or your deployed URL).
- Restart Expo (`expo start -c`).

## Endpoint notes
- `request-otp` returns `{ devOtp }` for now. Wire an email/SMS service later.
- `verify-otp` auto-creates students; admins must be in `ADMIN_EMAILS` if set.
- `orders` deduct credits inside a transaction and increments the order counter.
- Status accepts `pending|preparing|completed` (case-insensitive).

## Deploying
- Any Postgres-compatible host works (Railway, Render, Supabase, Neon, RDS).
- Set env vars on the host; run `prisma migrate deploy` and `prisma db seed` once.
- Expose the `PORT` you configure; update the Expo env to the deployed URL.
