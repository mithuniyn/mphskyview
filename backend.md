# Backend Documentation

## Purpose
This file documents the backend microservices, the services that must be running for the application to work, the request routing and data flow, the public API routes, and the SQL database configuration used by the backend.

## Services that must be running
- `backend/service-registry` (Eureka registry) on port **8761**
- `backend/flight-service` on port **8082**
- `backend/booking-service` on port **8083**
- `backend/payment-service` on port **8084**
- `backend/notification-service` on port **8085**
- `backend/auth-service` on port **8086**
- `backend/api-gateway` on port **8080**
- Optional: `backend/db-migration` for database initialization before running the services

## Recommended startup order
1. Start `service-registry`
2. Start all backend microservices (`auth`, `flight`, `booking`, `payment`, `notification`)
3. Start `api-gateway`
4. Start frontend app

## Common backend database configuration
By default, all backend modules use the same MySQL database connection:

- JDBC URL: `jdbc:mysql://localhost:3306/skyline_airways_auth`
- Driver: `com.mysql.cj.jdbc.Driver`
- Database name: `skyline_airways_auth`

This database is configured in module-level `application.yml` files and is used by:
- `auth-service`
- `booking-service`
- `flight-service`
- `payment-service`
- `notification-service`
- `db-migration`

## API gateway routing
The gateway routes frontend traffic to each service by path prefix:

- `/api/auth/**` → `auth-service`
- `/api/admin/auth/**` → `auth-service`
- `/api/wallet` and `/api/v1/wallet` → `auth-service`
- `/api/v1/flights/**` → `flight-service`
- `/api/v1/bookings/**` → `booking-service`
- `/api/v1/seats/**` → `booking-service`
- `/api/v1/payments/**` → `payment-service`
- `/api/v1/notifications/**` → `notification-service`

## Service API endpoints
### Auth service
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/v1/wallet`
- `POST /api/v1/wallet/add`
- `POST /api/v1/wallet/deduct`

### Booking service
- `POST /api/v1/seats/lock`
- `POST /api/v1/seats/release`
- `POST /api/v1/bookings`
- `GET /api/v1/bookings/user/{userId}`
- `GET /api/v1/bookings/{bookingId}`

### Flight service
- `GET /api/v1/flights`
- `GET /api/v1/flights/{id}`
- `POST /api/v1/flights`
- `DELETE /api/v1/flights/{id}`
- `POST /api/v1/flights/{id}/seats/occupy`

### Payment service
- `POST /api/v1/payments/process`
- `GET /api/v1/payments/booking/{bookingId}`

### Notification service
- `POST /api/v1/notifications/booking-confirmation`
- `POST /api/v1/notifications/payment-success`
- `POST /api/v1/notifications/payment-failed`

## Data flow overview
1. The frontend calls the gateway on `/api/...`.
2. The gateway forwards `/auth`, `/wallet`, `/flights`, `/bookings`, `/seats`, `/payments`, and `/notifications` to the correct service.
3. `auth-service` performs login, registration, JWT issuance, and wallet operations.
4. `flight-service` returns flight listings and flight details.
5. `booking-service` handles seat lock/release and booking creation, then validates with payment.
6. `payment-service` processes payments and exposes payment status.
7. `notification-service` sends email notifications for booking and payment events.

## Booking + payment flow
- The frontend requests seat locking via `POST /api/v1/seats/lock`.
- The booking service locks seats and saves a pending booking.
- The wallet balance is checked via `GET /api/v1/wallet`.
- The frontend deducts wallet money using `POST /api/v1/wallet/deduct`.
- The booking is confirmed via `POST /api/v1/bookings`.
- The payment status may be verified with `GET /api/v1/payments/booking/{bookingId}`.
- On successful booking/payment, the notification service sends confirmation emails.

## Security notes
- JWT authorization is required for wallet, booking, seat, payment, and notification API calls.
- Unauthenticated access is allowed for login and registration.
- Flight listing endpoints are public.

## Running the backend
From the `backend` folder, start services with Maven or provided scripts.

Example commands:
- `cd backend/service-registry && mvn spring-boot:run`
- `cd backend/auth-service && mvn spring-boot:run`
- `cd backend/flight-service && mvn spring-boot:run`
- `cd backend/booking-service && mvn spring-boot:run`
- `cd backend/payment-service && mvn spring-boot:run`
- `cd backend/notification-service && mvn spring-boot:run`
- `cd backend/api-gateway && mvn spring-boot:run`

The gateway should start after the services are registered, and the frontend should then be able to use the full booking and wallet flows.
