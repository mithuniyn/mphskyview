# Backend Overview

## Purpose
This document summarizes the backend services, common build/run steps, and key notes.

## Services
- `auth-service`, `booking-service`, `flight-service`, `payment-service`, `notification-service`, `service-registry`, `db-migration`

## Build
- Use Maven at repo root or per-module: `mvn clean package`

## Run
- Run individual services from their module directories (use provided run scripts where available) or use `mvn -pl <module> spring-boot:run`.

## Notes
- Each service generally follows Spring Boot conventions; check module `pom.xml` for specifics.

## Email Notifications (Implemented)

Email notifications are now implemented using Spring Mail (SMTP) in both `auth-service` and `booking-service`.

- **Auth service emails**
	- Successful registration email (welcome template)
	- Successful login email (login alert template)
- **Booking service emails**
	- Booking confirmation email after successful booking
	- Includes booking reference, seat info, passenger details, and check-in guidance

### Where it is configured

- `backend/auth-service/src/main/resources/application.yml`
- `backend/booking-service/src/main/resources/application.yml`

Both services use the `spring.mail.*` configuration:

- `spring.mail.host`
- `spring.mail.port`
- `spring.mail.username`
- `spring.mail.password`
- SMTP TLS/auth properties under `spring.mail.properties.mail.smtp.*`

### Trigger points

- **Registration email:** sent after user registration succeeds in auth workflow.
- **Login alert email:** sent after user login succeeds in auth workflow.
- **Booking confirmation email:** sent after booking is successfully created in booking workflow.

### Reliability behavior

- Email sending failures are logged.
- Core business operations (register/login/booking) continue even if email sending fails.

## Data Flow: how requests move through the backend

This section explains a typical request lifecycle and how data flows through layers: Controllers, Services, Models (Entities/DTOs), Repositories/DAOs, and Views (responses). It is written to match the Spring Boot microservice structure used in this repo.

- **Client → Controller (API layer):**
	- The frontend or another service sends an HTTP request to an endpoint exposed by a controller (e.g., `BookingController`).
	- The controller is responsible for request validation (basic checks, `@Valid`), extracting path/query parameters, and translating raw HTTP input into domain DTOs or method arguments.

- **Controller → Service (business layer):**
	- Controllers delegate business logic to service classes (e.g., `BookingService`).
	- Services orchestrate use cases: they apply business rules, coordinate calls to repositories, other services, message queues, or external APIs, and handle transactions (`@Transactional`) when needed.

- **Service → Repository/DAO (data access):**
	- Services call repository interfaces (Spring Data JPA `Repository` or custom DAOs) to persist or query `Entity` objects from the database.
	- Repositories return Entities or projections; services convert Entities to domain-level DTOs when returning data to higher layers.

- **Models: Entities vs DTOs vs View models**
	- **Entities**: JPA-mapped classes that represent database tables. They contain persistence annotations and relationships (`@Entity`, `@OneToMany`). Keep them focused on persistence concerns.
	- **DTOs (Data Transfer Objects)**: Plain objects used to transfer data between layers or services (e.g., `BookingRequestDTO`, `BookingResponseDTO`). DTOs shape the API contract and prevent exposing internal Entities directly.
	- **View models / Response objects**: Final shapes returned by controllers, often derived from DTOs and tailored for the frontend.

- **Transactions and error handling**
	- Services manage transactions; annotate methods with `@Transactional` to ensure atomic updates.
	- Exceptions thrown in services bubble up to controllers where `@ControllerAdvice` and exception handlers map them to HTTP error responses.

- **Inter-service communication**
	- For calls between microservices, services use REST clients (e.g., `RestTemplate`/`WebClient`) or message brokers. Communication should use well-defined DTOs and resilient patterns (timeouts, retries, circuit breakers).

- **Caching and performance**
	- Services may use caches (e.g., `@Cacheable`) to reduce DB load. Caches sit between the service and repository layers and must be invalidated on writes.

- **Asynchronous work**
	- Long-running tasks (payments, notifications) should be delegated to async workers via message queues or `@Async` methods. The service enqueues work and returns a response or status to the caller.

- **Security and auth flow**
	- Authentication/authorization happen at the controller layer (filters, `Spring Security`). Controllers receive an authenticated principal and pass user context to services for authorization decisions.

## Typical code mapping (where to look in this repo)

- Controllers: modules/*/src/main/java/.../*controller*/ (look for `*Controller` classes)
- Services: modules/*/src/main/java/.../*service*/ (look for `*Service` classes)
- Repositories/DAOs: modules/*/src/main/java/.../*repository*/ (look for `*Repository` interfaces)
- Models/Entities: modules/*/src/main/java/.../*model*/ or `entity` packages (look for `@Entity`)
- DTOs: packages named `dto`, `payload`, or `api.model` depending on the module structure
- Exception handlers: look for classes annotated with `@ControllerAdvice`

## Example flow (booking a flight)

1. Frontend POSTs `BookingRequestDTO` to `/api/bookings` → handled by `BookingController`.
2. `BookingController` validates input and calls `BookingService.createBooking(bookingRequest)`.
3. `BookingService`:
	 - Verifies business rules (seat availability) by querying `FlightRepository` and `SeatRepository`.
	 - Reserves seat, creates `Booking` entity, and saves via `BookingRepository` inside a transaction.
	 - Calls `PaymentService` (sync or via message) to process payment.
	 - On success, publishes an event to a message broker for `NotificationService` to send emails.
4. Controller returns `BookingResponseDTO` (mapped from `Booking` entity) to the frontend.

## Testing and observability

- Unit tests target services and controllers with mocks for repositories and external clients.
- Integration tests run with an in-memory DB (H2) or test-containers to verify the end-to-end data flow.
- Add logs at service boundaries and use metrics/tracing (e.g., OpenTelemetry) for distributed tracing across services.

---

If you want, I can expand this with concrete class examples from the repo (I can search for `*Controller`, `*Service`, and `@Entity` files) and add snippets showing mapping between DTOs and Entities.
