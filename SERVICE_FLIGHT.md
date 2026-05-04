# 🟢 Flight Service (Port 8082)

## Overview
The **Flight Service** handles:
- Flight creation, reading, updating, deleting
- Seat class management (Business, Economy)
- Automatic seat generation
- Pricing calculations
- Seat occupation and availability tracking

## Dependencies
- ✅ Eureka must be running (on port 8761)
- ✅ Auth Service must be running (on port 8085)
- ✅ MySQL must be running
- ✅ Java 17+ installed

---

## ✅ Startup Instructions

### Command to Run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\flight-service
mvn clean install
mvn spring-boot:run
```

### Step-by-Step:

1. Open **Command Prompt** or **PowerShell** (Terminal 3)
2. Make sure Eureka is running (Terminal 1)
3. Make sure Auth Service is running (Terminal 2)
4. Copy and paste the above command
5. Wait for output: `Started FlightServiceApplication in X.XXX seconds`
6. Check logs for: `Registering instance...with status UP`

---

## 📊 Expected Output

```
[main] org.springframework.core.env.PropertySourceLoader : Loading properties file from class path resource [application.yml]

[main] org.springframework.data.repository.config.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 28 ms

[main] com.skyline.flight.FlightServiceApplication : Started FlightServiceApplication in 6.891 seconds (JVM running for 8.234)

[main] com.netflix.discovery.DiscoveryClient : Registering instance HMACHINE:flight-service:8082 with status UP
[main] com.netflix.discovery.DiscoveryClient : Discovery Client initialized at timestamp 1715000000000

Hibernate: CREATE TABLE IF NOT EXISTS flights...
Hibernate: CREATE TABLE IF NOT EXISTS seat_classes...
Hibernate: CREATE TABLE IF NOT EXISTS seat_class_seats...
```

---

## 🔍 Verification

### 1. Check Console
Should show: **"Started FlightServiceApplication"**  
And: **"Registering instance...with status UP"**

### 2. Verify in Eureka Dashboard
```
http://localhost:8761
```
You should see:
```
Application: FLIGHT-SERVICE
  Instance: HMACHINE:flight-service:8082
  Status: UP
```

### 3. Check Health Endpoint
```bash
curl http://localhost:8082/actuator/health
```

Expected response:
```json
{
  "status": "UP"
}
```

### 4. Get All Flights
```bash
curl http://localhost:8082/api/v1/flights
```

Expected: Empty array `[]` (if no flights created yet)

---

## 📝 Configuration File

**Location**: `backend/flight-service/src/main/resources/application.yml`

**Key Settings**:
```yaml
server:
  port: 8082

spring:
  application:
    name: flight-service
  
  datasource:
    url: jdbc:mysql://localhost:3306/skyline_airways_auth
    username: root
    password: root@39
    driver-class-name: com.mysql.cj.jdbc.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 5
  
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: false

eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka
  instance:
    lease-renewal-interval-in-seconds: 5
    prefer-ip-address: false
```

---

## 🎯 What This Service Provides

### API Endpoints (Direct or via API Gateway):

```
POST   /api/v1/flights                    - Create new flight
GET    /api/v1/flights                    - Get all flights
GET    /api/v1/flights/{id}               - Get flight details
DELETE /api/v1/flights/{id}               - Delete flight
POST   /api/v1/flights/{id}/seats/occupy  - Mark seat as occupied
```

### Database Tables Created:

```sql
- flights              (id, flightNumber, aircraftType, baseFare, taxes, etc.)
- seat_classes        (id, flight_id, classType, className, rows, etc.)
- seat_class_seats    (seat_class_id, seatNumber, row, column, seatStatus)
```

---

## 🚀 Sample Flight Creation

### Request:

```bash
curl -X POST http://localhost:8080/api/v1/flights \
  -H "Content-Type: application/json" \
  -d '{
    "flightNumber": "SG101",
    "aircraftType": "Boeing 777",
    "baseFare": 5000,
    "taxes": 500,
    "businessMultiplier": 1.8,
    "sourceAirport": "DEL",
    "destinationAirport": "BOM",
    "departureTime": "2026-05-15T08:00:00Z",
    "arrivalTime": "2026-05-15T11:30:00Z",
    "flightImage": "",
    "seatClasses": [
      {
        "classType": "BUSINESS",
        "className": "Business Class",
        "rows": 4,
        "columnsPerRow": 2
      },
      {
        "classType": "ECONOMY",
        "className": "Economy Class",
        "rows": 20,
        "columnsPerRow": 6
      }
    ]
  }'
```

### Response (201 Created):

```json
{
  "id": 1,
  "flightNumber": "SG101",
  "aircraftType": "Boeing 777",
  "baseFare": 5000,
  "taxes": 500,
  "businessMultiplier": 1.8,
  "sourceAirport": "DEL",
  "destinationAirport": "BOM",
  "departureTime": "2026-05-15T08:00:00Z",
  "arrivalTime": "2026-05-15T11:30:00Z",
  "economyPrice": 5500,
  "businessPrice": 9500,
  "totalSeats": 128,
  "seatClasses": [...]
}
```

---

## ⚠️ Troubleshooting

### Port 8082 Already in Use

```bash
# Find process using port 8082
netstat -ano | findstr :8082

# Kill the process (Windows)
taskkill /PID <PID_NUMBER> /F
```

### "Failed to register with Eureka"

**Cause**: Eureka not running on port 8761

**Solution**: 
1. Check Terminal 1 - Eureka running?
2. If not, start Eureka first
3. Wait 5-10 seconds for registration

### MySQL Connection Error

**Cause**: MySQL not running

**Solution**:
```bash
net start MySQL80
```

### 503 Service Unavailable from Gateway

**Cause**: Flight Service not registered with Eureka yet

**Solution**:
1. Wait 10-15 seconds
2. Check Eureka dashboard
3. Verify service shows as UP

### Flight Creation Returns 500 Error

**Causes**:
- Missing required fields in payload
- Invalid seat configuration
- Database constraint violation

**Solution**:
- Check console logs for detailed error
- Verify all required fields are sent
- Check payload structure matches schema

### Tables Not Creating

**Cause**: `ddl-auto: update` not set in application.yml

**Solution**:
1. Check application.yml has `ddl-auto: update`
2. Restart service
3. Check console logs for Hibernate SQL

---

## 🔄 Flight Pricing Logic

Prices are calculated when flight is created:

```
Economy Price = Base Fare + Taxes
Business Price = (Base Fare × Business Multiplier) + Taxes

Example:
baseFare = 5000
taxes = 500
businessMultiplier = 1.8

economyPrice = 5000 + 500 = 5500
businessPrice = (5000 × 1.8) + 500 = 9500
```

---

## 🛫 Seat Generation

When you create seat classes, seats are auto-generated:

```
Business Class:
  - rows: 4
  - columnsPerRow: 2
  - Total: 4 × 2 = 8 seats
  - IDs: B1, B2, B3, B4, B5, B6, B7, B8

Economy Class:
  - rows: 20
  - columnsPerRow: 6
  - Total: 20 × 6 = 120 seats
  - IDs: E1, E2, E3, ..., E120
```

Each seat has:
- Seat number (B1, E25, etc.)
- Row number (1-20)
- Column number (1-6)
- Status (AVAILABLE, OCCUPIED, BLOCKED)

---

## 📊 Lifecycle

| Stage | Status | Action |
|-------|--------|--------|
| Before Start | ⭕ Down | Eureka + Auth running? |
| Starting | 🟡 Loading | Creating tables, registering |
| Running | 🟢 Up | Can create/manage flights |
| Stopping | 🟡 Shutting down | Deregistering from Eureka |
| After Stop | ⭕ Down | Can't manage flights |

---

## 🚀 After Flight Service Starts

Continue with:
1. ✅ Eureka running
2. ✅ Auth Service running
3. ✅ Flight Service running
4. ⏳ Start API Gateway (Port 8080)
5. ⏳ Start Frontend (Port 3000)

---

## 📌 Important Notes

- ✅ Creates tables automatically on first run
- ✅ Registers with Eureka for discovery
- ✅ All flights shared across user base
- ✅ Pricing calculated on creation, not on booking
- ✅ Seats auto-generated based on class configuration
- ✅ Reserved keywords (row, column) escaped in SQL

---

## 🔐 Security Features

- Service-to-service communication via Eureka
- JWT validation via API Gateway
- Input validation on flight creation
- Proper exception handling with error responses

---

## 📁 Project Structure

```
flight-service/
├── pom.xml                 (Dependencies)
├── src/main/
│   ├── java/
│   │   └── com/skyline/flight/
│   │       ├── FlightServiceApplication.java
│   │       ├── controller/     (REST endpoints)
│   │       ├── service/        (Business logic)
│   │       ├── repository/     (Database access)
│   │       ├── model/          (Flight, SeatClass, Seat)
│   │       ├── exception/      (Error handling)
│   │       └── config/         (Spring config)
│   └── resources/
│       └── application.yml     (Configuration)
└── target/                (Compiled code)
```

---

## ✨ Key Components

### FlightController
- REST endpoints for CRUD operations
- Input validation
- Error handling with proper HTTP status codes

### FlightService
- Business logic for flight operations
- Pricing calculations
- Seat class and seat management
- Database transactions

### Flight Model
- JPA entity
- OneToMany relationship with SeatClass
- Cascade delete enabled

### SeatClass Model
- Seat cabin type (Business, Economy)
- Pricing per class
- OneToMany relationship with Seat

### Seat Model (Embeddable)
- Individual seat representation
- Row and column escaped (backticks for MySQL keywords)
- Seat status tracking

---

## 🧪 Testing Flight Service

### 1. Create a Flight

```bash
curl -X POST http://localhost:8080/api/v1/flights \
  -H "Content-Type: application/json" \
  -d '{
    "flightNumber": "SG202",
    "aircraftType": "Airbus A320",
    "baseFare": 3000,
    "taxes": 300,
    "businessMultiplier": 2.0,
    "sourceAirport": "BOM",
    "destinationAirport": "DXB",
    "departureTime": "2026-05-20T10:00:00Z",
    "arrivalTime": "2026-05-20T13:00:00Z",
    "flightImage": "",
    "seatClasses": [
      {
        "classType": "BUSINESS",
        "className": "First Class",
        "rows": 3,
        "columnsPerRow": 2
      },
      {
        "classType": "ECONOMY",
        "className": "Eco",
        "rows": 15,
        "columnsPerRow": 6
      }
    ]
  }'
```

Expected: `201 Created` with flight details

### 2. Get All Flights

```bash
curl http://localhost:8080/api/v1/flights
```

Expected: JSON array with all created flights

### 3. Get Specific Flight

```bash
curl http://localhost:8080/api/v1/flights/1
```

Expected: Detailed flight info with seat classes

### 4. Delete Flight

```bash
curl -X DELETE http://localhost:8080/api/v1/flights/1
```

Expected: `204 No Content`

---

## 🔧 Database Tables

### flights
```sql
CREATE TABLE flights (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  flight_number VARCHAR(50) UNIQUE,
  aircraft_type VARCHAR(100),
  base_fare DECIMAL(12, 2),
  taxes DECIMAL(12, 2),
  business_multiplier DOUBLE,
  source_airport VARCHAR(10),
  destination_airport VARCHAR(10),
  departure_time DATETIME,
  arrival_time DATETIME,
  economy_price DECIMAL(12, 2),
  business_price DECIMAL(12, 2),
  total_seats INT,
  flight_image TEXT,
  created_at TIMESTAMP
);
```

### seat_classes
```sql
CREATE TABLE seat_classes (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  flight_id BIGINT,
  class_type VARCHAR(50),
  class_name VARCHAR(100),
  rows INT,
  columns_per_row INT,
  total_seats INT,
  price_per_seat DECIMAL(12, 2),
  FOREIGN KEY (flight_id) REFERENCES flights(id)
);
```

### seat_class_seats
```sql
CREATE TABLE seat_class_seats (
  seat_class_id BIGINT,
  seat_number VARCHAR(50),
  `row` INT,
  `column` INT,
  seat_status VARCHAR(20),
  PRIMARY KEY (seat_class_id, seat_number),
  FOREIGN KEY (seat_class_id) REFERENCES seat_classes(id)
);
```

---

**Flight Service manages all flight data!** ✈️
