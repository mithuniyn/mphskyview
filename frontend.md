# Frontend Documentation

## Purpose
This file documents the frontend app, the backend services that must be running, the browser-to-backend request flow, the public API routes used by the UI, and the SQL database configuration used by the backend.

## Services that must be running
- `backend/service-registry` (Eureka registry) on port **8761**
- `backend/api-gateway` on port **8080**
- `backend/auth-service` on port **8086**
- `backend/flight-service` on port **8082**
- `backend/booking-service` on port **8083**
- `backend/payment-service` on port **8084**
- `backend/notification-service` on port **8085**
- Optional: `backend/db-migration` for database initialization only

## How frontend requests flow
1. The browser loads the React app from `frontend`.
2. The app sends API requests to the gateway proxy path `/api`.
3. The gateway forwards requests to the correct backend service.
4. Auth-protected requests include `Authorization: Bearer <token>`.
5. The backend returns JSON responses to the UI.

## Main frontend APIs used
The frontend is built to use the gateway API prefix, so real browser routes are:

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/v1/flights`
- `GET /api/v1/flights/:id`
- `POST /api/v1/seats/lock`
- `POST /api/v1/seats/release`
- `POST /api/v1/bookings`
- `GET /api/v1/bookings/user/:userId`
- `GET /api/v1/bookings/:bookingId`
- `GET /api/v1/wallet`
- `POST /api/v1/wallet/add`
- `POST /api/v1/wallet/deduct`
- `POST /api/v1/payments/process`
- `GET /api/v1/payments/booking/:bookingId`

## Data flow summary
- User logs in or registers through `auth-service`.
- Flight search and flight detail requests go to `flight-service`.
- Booking flow locks seats via `booking-service`, deducts wallet money via `auth-service`, and creates a booking via `booking-service`.
- Payment verification and processing routes to `payment-service`.
- Notifications are sent by `notification-service` after booking/payment events.

## SQL database names
All backend modules use the same MySQL database by default:

- `jdbc:mysql://localhost:3306/skyline_airways_auth`

This database name is specified in backend `application.yml` files and is used by:
- `auth-service`
- `booking-service`
- `flight-service`
- `payment-service`
- `notification-service`
- `db-migration`

## Notes for frontend setup
- Run in `frontend` directory:
  - `npm install`
  - `npm run dev`
- If the gateway is unavailable, the frontend may fall back to direct service URLs only for legacy wallet routes.
- Keep the backend services running before using booking, wallet, and payment flows.
