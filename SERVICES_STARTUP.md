# 🚀 Services Startup Guide

## Overview

Skyline Airways uses a **microservices architecture** with 5 main services running on different ports. All services must be started in sequence for the application to work properly.

---

## 📋 Services List

| # | Service Name | Port | Type | Status |
|---|---|---|---|---|
| 1 | Eureka Service Registry | 8761 | Discovery Service | 🟢 Required First |
| 2 | Auth Service | 8085 | Authentication | 🟢 Required |
| 3 | Flight Service | 8082 | Business Logic | 🟢 Required |
| 4 | API Gateway | 8080 | API Router | 🟢 Required |
| 5 | Frontend | 3000 | React App | 🟢 Required |

---

## ⚡ Quick Start (One Command)

If you're on Windows, double-click this file:
```
START_ALL_SERVICES.bat
```

Or run from command line:
```bash
START_ALL_SERVICES.bat
```

---

## 🛠️ Manual Startup (Step by Step)

### **Step 1️⃣: Start Eureka Service Registry (Port 8761)**

Open **Terminal 1** and run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\service-registry
mvn clean install
mvn spring-boot:run
```

**Expected Output:**
```
Started ServiceRegistryApplication in X seconds
```

**Verify:** Visit http://localhost:8761 in browser  
**Expected:** Eureka dashboard showing "Instances currently registered with Eureka"

---

### **Step 2️⃣: Start Auth Service (Port 8085)**

Open **Terminal 2** and run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\auth-service
mvn clean install
mvn spring-boot:run
```

**Expected Output:**
```
Started AuthServiceApplication in X seconds
Registering with Eureka with instanceId: [hostname]:auth-service:8085
```

**Verify:** Check Eureka dashboard - you should see `AUTH-SERVICE` listed

---

### **Step 3️⃣: Start Flight Service (Port 8082)**

Open **Terminal 3** and run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\flight-service
mvn clean install
mvn spring-boot:run
```

**Expected Output:**
```
Started FlightServiceApplication in X seconds
Registering with Eureka with instanceId: [hostname]:flight-service:8082
```

**Verify:** Check Eureka dashboard - you should see `FLIGHT-SERVICE` listed

---

### **Step 4️⃣: Start API Gateway (Port 8080)**

Open **Terminal 4** and run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\api-gateway
mvn clean install
mvn spring-boot:run
```

**Expected Output:**
```
Started ApiGatewayApplication in X seconds
Registering with Eureka with instanceId: [hostname]:api-gateway:8080
```

**Verify:** Check Eureka dashboard - you should see `API-GATEWAY` listed

---

### **Step 5️⃣: Start Frontend (Port 3000)**

Open **Terminal 5** and run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\frontend
npm install
npm run dev
```

**Expected Output:**
```
VITE v4.x.x  ready in X ms

➜  Local:   http://localhost:3000/
➜  press h to show help
```

**Verify:** Visit http://localhost:3000 in browser  
**Expected:** Skyline Airways homepage loads

---

## ✅ Complete Startup Validation

After all services are running, verify:

1. **Eureka Dashboard**
   ```
   http://localhost:8761
   ```
   Should show all 4 services (AUTH-SERVICE, FLIGHT-SERVICE, API-GATEWAY, and any others)

2. **API Gateway Health**
   ```bash
   curl http://localhost:8080/actuator/health
   ```
   Expected: `{"status":"UP"}`

3. **Flight Service API**
   ```bash
   curl http://localhost:8080/api/v1/flights
   ```
   Expected: List of flights (empty array if no flights created)

4. **Frontend**
   ```
   http://localhost:3000
   ```
   Should load Skyline Airways homepage

---

## 🔧 Service Details

### **1. Eureka Service Registry (8761)**
- **Purpose**: Service discovery and registration
- **Must start**: FIRST (all other services depend on it)
- **Configuration file**: `backend/service-registry/src/main/resources/application.yml`
- **Type**: Spring Boot application

### **2. Auth Service (8085)**
- **Purpose**: User authentication, JWT generation, wallet management
- **Depends on**: Eureka, MySQL
- **Configuration file**: `backend/auth-service/src/main/resources/application.yml`
- **Database**: Connects to `skyline_airways_auth` (auto-created)
- **Type**: Spring Boot microservice

### **3. Flight Service (8082)**
- **Purpose**: Flight management, seat allocation, pricing
- **Depends on**: Eureka, MySQL
- **Configuration file**: `backend/flight-service/src/main/resources/application.yml`
- **Database**: Connects to `skyline_airways_auth` (same database)
- **Type**: Spring Boot microservice

### **4. API Gateway (8080)**
- **Purpose**: Central entry point, routes requests to appropriate services
- **Depends on**: Eureka, Auth Service, Flight Service
- **Configuration file**: `backend/api-gateway/src/main/resources/application.yml`
- **Routes**:
  - `/api/v1/flights/**` → FLIGHT-SERVICE
  - `/api/v1/auth/**` → AUTH-SERVICE
- **Type**: Spring Cloud Gateway

### **5. Frontend (3000)**
- **Purpose**: User interface (React application)
- **Depends on**: API Gateway running on 8080
- **Configuration file**: `frontend/vite.config.mjs`
- **Type**: Node.js/React application

---

## 📊 Service Dependencies

```
┌─────────────────────┐
│  Frontend (3000)    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  API Gateway (8080) │
└───────┬──────┬──────┘
        │      │
        ▼      ▼
    ┌───────────────────┐    ┌──────────────────┐
    │ Flight Service    │    │  Auth Service    │
    │     (8082)        │    │     (8085)       │
    └───────┬───────────┘    └────────┬─────────┘
            │                         │
            └────────────┬────────────┘
                         ▼
            ┌───────────────────────┐
            │  Eureka Registry      │
            │     (8761)            │
            └───────────────────────┘
                         ▼
            ┌───────────────────────┐
            │  MySQL Database       │
            │    (localhost:3306)   │
            └───────────────────────┘
```

---

## 🔑 Database Connection Details

All Java services connect to the same database:

```
Host: localhost
Port: 3306
Username: root
Password: root@39
Database: skyline_airways_auth
```

**Tables created automatically by Hibernate**:
- `users` - User accounts
- `wallets` - User wallets
- `flights` - Flight information
- `seat_classes` - Cabin classes (Business, Economy)
- `seat_class_seats` - Individual seat mappings

---

## ⚠️ Troubleshooting

### Service fails to start

**Issue**: Port already in use
```bash
# Kill process on port (Windows)
netstat -ano | findstr :8080
taskkill /PID <PID> /F
```

**Issue**: MySQL not running
```bash
# Start MySQL (Windows)
net start MySQL80
```

**Issue**: Maven not found
```bash
# Verify Maven installation
mvn -v
```

### Services won't register with Eureka

**Solution**: Wait 10-15 seconds, Eureka registration takes time

**Check logs** for: `Registering with Eureka with instanceId`

### API Gateway returns 503 Service Unavailable

**Cause**: Backend services not registered with Eureka yet

**Solution**: 
1. Wait 15 seconds for service discovery
2. Check Eureka dashboard
3. Restart the service

---

## 🎯 Startup Order (IMPORTANT!)

```
1. Eureka (8761)        <- Start FIRST
   ↓ (wait 5 seconds)
2. Auth Service (8085)  <- Can start in parallel with Flight/Gateway
3. Flight Service (8082) <- Can start in parallel with Auth/Gateway
4. API Gateway (8080)   <- Start last for backend (depends on others)
   ↓ (wait 5 seconds)
5. Frontend (3000)      <- Start last
```

---

## 📱 Testing After Startup

### Login to Admin Panel

```
URL: http://localhost:3000/admin/login
Username: MITHUN M N
Password: Mimmi123
```

### Add a Flight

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
      {"classType": "BUSINESS", "className": "Business", "rows": 4, "columnsPerRow": 2},
      {"classType": "ECONOMY", "className": "Economy", "rows": 10, "columnsPerRow": 6}
    ]
  }'
```

Expected response: `201 Created` with flight details

### Get All Flights

```bash
curl http://localhost:8080/api/v1/flights
```

---

## 🛑 Stopping Services

**To stop all services**, press `Ctrl + C` in each terminal

**Clean shutdown order** (optional):
1. Frontend terminal
2. API Gateway terminal
3. Flight Service terminal
4. Auth Service terminal
5. Eureka terminal

---

## 💾 Starting Services on System Restart

After system restart, run:

```bash
START_ALL_SERVICES.bat
```

Or manually run the commands from Step 1-5 above.

---

## ✨ Tips

- Keep all 5 terminals visible side-by-side to monitor all services
- Watch the logs for any errors
- Services take 15-20 seconds total to fully start and register
- Frontend should load once API Gateway is UP
- If anything fails, check MySQL is running first

---

**Happy coding!** 🚀
