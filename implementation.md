# Implementation Plan (Frontend + Backend)

## Frontend
- Summary: React app in `frontend/`.
- Tasks: install deps, implement UI flows, wire API endpoints to backend.

## Backend
- Summary: Java Spring Boot microservices under `backend/`.
- Tasks: build services, provide REST endpoints, secure auth, and integrate with DB.

## Implemented: Email Automation

- Registration success email is sent by `auth-service`.
- Login success alert email is sent by `auth-service`.
- Booking confirmation email is sent by `booking-service`.
- Templates are HTML-based and include travel/security context.
- SMTP is configured via `spring.mail.*` in each service `application.yml`.

## Integration Steps
1. Define API contracts between frontend and backend.
2. Run backend services locally and expose endpoints.
3. Point frontend configuration to local backend endpoints and verify flows.

## Acceptance
- End-to-end booking flow functions in dev environment.
- Registration, login, and booking flows trigger email notifications when SMTP credentials are configured.
