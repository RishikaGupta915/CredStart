# Backend And Cross Integration Guide

## Current Integration Architecture

The app now uses a backend adapter boundary:

- `src/services/backend/types.ts`: shared backend contract interface
- `src/services/backend/mockBackend.ts`: local in-memory backend implementation
- `src/services/backend/httpBackend.ts`: real HTTP backend implementation
- `src/services/backend/index.ts`: runtime adapter selection
- `src/services/sessionStore.ts`: persisted auth session
- `src/context/appContext.tsx`: app orchestration and state updates through the adapter

By default, the app runs on the mock backend.

## Switching To A Real Backend

Set this environment variable before running Expo:

- `EXPO_PUBLIC_API_BASE_URL=https://your-api-domain.com`

When this variable exists, `src/services/backend/index.ts` switches from mock to HTTP adapter automatically.

## Required Backend Endpoints

### Auth

- `POST /auth/request-otp`
- `POST /auth/verify-otp`
- `GET /auth/me`

### Menu

- `GET /menu/daily`
- `POST /admin/menu/daily`
- `DELETE /admin/menu/daily/:id`

### Orders

- `GET /orders`
- `POST /orders`
- `PATCH /orders/:orderId/status`

### Students

- `GET /admin/students`

## Expected Payloads

### POST /auth/request-otp

Request:

```json
{ "email": "student@uni.edu", "role": "student" }
```

Response: `204` or `{ "ok": true }`

### POST /auth/verify-otp

Request:

```json
{ "email": "student@uni.edu", "role": "student", "otp": "1234" }
```

Response:

```json
{
  "token": "jwt-token",
  "role": "student",
  "user": {
    "studentId": "STD-1001",
    "name": "Student Name",
    "email": "student@uni.edu",
    "credits": 1000
  }
}
```

### GET /auth/me

Headers:

- `Authorization: Bearer <token>`

Response:

```json
{
  "role": "admin",
  "user": {
    "name": "Admin User",
    "email": "admin@mess.edu",
    "role": "admin"
  }
}
```

### GET /menu/daily

Response:

```json
[
  {
    "id": "daily-1",
    "name": "Choco Pastry",
    "credits": 120,
    "category": "Special",
    "isNew": true
  }
]
```

### GET /orders

Response:

```json
[
  {
    "orderId": "#991",
    "studentId": "STD-1102",
    "studentName": "John Doe",
    "items": [{ "name": "Chicken Burger", "credits": 70, "qty": 1 }],
    "total": 70,
    "status": "preparing",
    "timestamp": "Today, 12:30 PM"
  }
]
```

### POST /orders

Request:

```json
{
  "studentId": "STD-4492",
  "items": [
    {
      "id": "fm-01",
      "name": "Veg Sandwich",
      "credits": 30,
      "category": "Sandwich",
      "quantity": 2
    }
  ]
}
```

Response:

```json
{
  "order": {
    "orderId": "#992",
    "studentId": "STD-4492",
    "studentName": "Alex Student",
    "items": [{ "name": "Veg Sandwich", "credits": 30, "qty": 2 }],
    "total": 60,
    "status": "preparing",
    "timestamp": "Today, 02:40 PM"
  },
  "studentCredits": 1180,
  "nextOrderNum": 993
}
```

### PATCH /orders/:orderId/status

Request:

```json
{ "status": "completed" }
```

Response: full updated order object.

### GET /admin/students

Response:

```json
[
  {
    "studentId": "STD-4492",
    "name": "Alex Student",
    "email": "alex@uni.edu",
    "credits": 1180
  }
]
```

## Integration Responsibilities

- Backend must be source of truth for credit deduction and order status transitions.
- Frontend context only reflects backend responses.
- Session persistence is handled through `src/services/sessionStore.ts`.

## Suggested Next Backend Milestones

1. Add JWT signing and verification for `/auth/*` and `/admin/*` routes.
2. Add role middleware for admin endpoints.
3. Add idempotency key support for `POST /orders`.
4. Add SSE or WebSocket push for order status updates.
5. Add schema validation and rate limiting on OTP endpoints.
