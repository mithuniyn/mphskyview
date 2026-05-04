# 📋 Complete Services Startup Reference

## Quick Summary

Skyline Airways has **5 services** that must be started in a specific order.

---

## ✨ Service Overview Table

| Service | Port | Type | Start Time | Dependency |
|---------|------|------|------------|-----------|
| 🔵 Eureka | 8761 | Registry | ~5-10s | None (Start FIRST) |
| 🔵 Auth Service | 8085 | Microservice | ~7-10s | Eureka |
| 🟢 Flight Service | 8082 | Microservice | ~6-10s | Eureka |
| 🟠 API Gateway | 8080 | Gateway | ~5-8s | Eureka + Auth + Flight |
| 🟣 Frontend | 3000 | React App | ~5-10s | API Gateway |

---

## 🎯 Startup Order (MANDATORY)

```
Step 1: Start Eureka Registry
        ↓ (wait 5 seconds)
Step 2: Start Auth Service
Step 3: Start Flight Service  } (can run in parallel)
        ↓ (wait 5 seconds)
Step 4: Start API Gateway
        ↓ (wait 5 seconds)
Step 5: Start Frontend
        ↓
🎉 READY TO USE!
```

---

## 📂 All Service Startup Commands

### Terminal 1 - Eureka Service Registry (Port 8761)

**File to Read**: [SERVICE_EUREKA.md](SERVICE_EUREKA.md)

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\service-registry
mvn clean install
mvn spring-boot:run
```

**Expected**: "Started ServiceRegistryApplication"

**Verify**: http://localhost:8761 → Eureka Dashboard

---

### Terminal 2 - Auth Service (Port 8085)

**File to Read**: [SERVICE_AUTH.md](SERVICE_AUTH.md)

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\auth-service
mvn clean install
mvn spring-boot:run
```

**Expected**: "Registering instance...AUTH-SERVICE"

**Verify**: Check Eureka dashboard - AUTH-SERVICE should appear

---

### Terminal 3 - Flight Service (Port 8082)

**File to Read**: [SERVICE_FLIGHT.md](SERVICE_FLIGHT.md)

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\flight-service
mvn clean install
mvn spring-boot:run
```

**Expected**: "Registering instance...FLIGHT-SERVICE"

**Verify**: Check Eureka dashboard - FLIGHT-SERVICE should appear

---

### Terminal 4 - API Gateway (Port 8080)

**File to Read**: [SERVICE_GATEWAY.md](SERVICE_GATEWAY.md)

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\api-gateway
mvn clean install
mvn spring-boot:run
```

**Expected**: "Registering instance...API-GATEWAY"

**Verify**: http://localhost:8080 routes to backend services

---

### Terminal 5 - Frontend (Port 3000)

**File to Read**: [SERVICE_FRONTEND.md](SERVICE_FRONTEND.md)

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\frontend
npm install
npm run dev
```

**Expected**: "VITE...ready in...ms"

**Verify**: http://localhost:3000 → Skyline Airways UI

---

## 🔗 Service Dependencies Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                      Frontend (3000)                          │
│                   [React UI Layer]                            │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────────┐
│                   API Gateway (8080)                          │
│         [Central Entry Point + JWT Validation]                │
└────────┬──────────────────────────────────────┬───────────────┘
         │                                      │
         ▼                                      ▼
    ┌─────────────────┐                  ┌──────────────────┐
    │ Flight Service  │                  │  Auth Service    │
    │    (8082)       │                  │    (8085)        │
    │   [Flights]     │                  │  [Users, JWT]    │
    └────────┬────────┘                  └────────┬─────────┘
             │                                    │
             └────────────────┬────────────────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │  Eureka Registry    │
                    │     (8761)          │
                    │ [Service Discovery] │
                    └─────────────────────┘
                              │
                              ▼
                    ┌─────────────────────┐
                    │  MySQL Database     │
                    │  (localhost:3306)   │
                    │  [Data Storage]     │
                    └─────────────────────┘
```

---

## 💾 Database Configuration

**All services connect to:**

```
Host: localhost
Port: 3306
Username: root
Password: root@39
Database: skyline_airways_auth
```

**Tables auto-created by Hibernate:**
- `users` - User accounts
- `wallets` - User wallets
- `flights` - Flight data
- `seat_classes` - Cabin classes
- `seat_class_seats` - Individual seats

---

## 📱 Testing Each Service

### 1️⃣ Eureka - Service Registry (Port 8761)

**Test URL**: http://localhost:8761

**Expected**: Dashboard showing service instances

**Status**: ✅ UP → See "Instances currently registered with Eureka"

---

### 2️⃣ Auth Service (Port 8085)

**Test Command**:
```bash
curl http://localhost:8085/actuator/health
```

**Expected**: `{"status":"UP"}`

**Or Test Login**:
```bash
curl -X POST http://localhost:8085/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"MITHUN M N","password":"Mimmi123"}'
```

**Expected**: JWT token returned

---

### 3️⃣ Flight Service (Port 8082)

**Test Command**:
```bash
curl http://localhost:8082/api/v1/flights
```

**Expected**: Array of flights (empty if none created)

---

### 4️⃣ API Gateway (Port 8080)

**Test Command**:
```bash
curl http://localhost:8080/actuator/health
```

**Expected**: Gateway UP and all services discovered

**Test Routing**:
```bash
curl http://localhost:8080/api/v1/flights
```

**Expected**: Routes to Flight Service and returns flights

---

### 5️⃣ Frontend (Port 3000)

**Test URL**: http://localhost:3000

**Expected**: Skyline Airways homepage loads with:
- ✅ Header visible
- ✅ Search flights section
- ✅ Footer visible
- ✅ No console errors

---

## ⏱️ Total Startup Time

| Service | Startup Time | Cumulative |
|---------|---|---|
| Eureka | 5-10s | 5-10s |
| Auth Service | 7-10s | 12-20s |
| Flight Service | 6-10s | 18-30s |
| API Gateway | 5-8s | 23-38s |
| Frontend | 5-10s | 28-48s |

**Total: 30-50 seconds for entire system** ⏱️

---

## 🚀 One-Command Startup

Instead of 5 terminals, use the batch file (Windows):

```bash
START_ALL_SERVICES.bat
```

This:
1. Opens 5 command windows
2. Starts services in correct order
3. Waits for each to be ready
4. Opens browser to http://localhost:3000

---

## 📋 Pre-Startup Checklist

Before starting services, verify:

- [ ] MySQL is running
  ```bash
  net start MySQL80
  ```

- [ ] Java is installed
  ```bash
  java -version
  ```

- [ ] Maven is installed
  ```bash
  mvn -version
  ```

- [ ] Node.js is installed (For frontend only)
  ```bash
  node -v
  npm -v
  ```

- [ ] No services already running on ports 8761, 8085, 8082, 8080, 3000
  ```bash
  netstat -ano | findstr :8761
  netstat -ano | findstr :8085
  netstat -ano | findstr :8082
  netstat -ano | findstr :8080
  netstat -ano | findstr :3000
  ```

---

## 🎯 Post-Startup Checklist

After all services started, verify:

- [ ] All 5 services show in console logs as "Started"
- [ ] Eureka dashboard shows 4 services (all microservices + gateway)
- [ ] API Gateway successfully routes to other services (check gateway logs)
- [ ] Frontend loaded at http://localhost:3000 without errors
- [ ] Browser DevTools Network tab shows successful requests to /api/v1/flights

---

## 🆘 If Something Fails

### Service 1 (Eureka) Won't Start

**Solution**:
```bash
# Check if port 8761 is in use
netstat -ano | findstr :8761

# Kill process if in use
taskkill /PID <PID> /F

# Restart Eureka
```

### Service 2 (Auth) Won't Register

**Cause**: Eureka not running

**Solution**:
1. Verify Terminal 1 shows "Started ServiceRegistryApplication"
2. Check Eureka at http://localhost:8761
3. Restart Auth Service

### Service 3 (Flight) Won't Start

**Cause**: Maven issue or Java version

**Solution**:
```bash
# Check Java version (need 17+)
java -version

# Clear Maven cache
mvn clean

# Try again
mvn clean install
mvn spring-boot:run
```

### Service 4 (Gateway) Returns 503

**Cause**: Backend services not registered yet

**Solution**:
1. Wait 10-15 seconds
2. Check Eureka dashboard
3. Verify both Auth and Flight services show as UP
4. Restart Gateway

### Service 5 (Frontend) Won't Load

**Cause**: npm not installed or Gateway not responding

**Solution**:
```bash
# Install Node.js from https://nodejs.org

# Clear npm cache
npm cache clean --force

# Reinstall
npm install
npm run dev
```

---

## 🔐 Test Credentials

**Admin Login**:
```
Username: MITHUN M N
Email: mithun@skyline.com
Password: Mimmi123
```

**Admin Panel**: http://localhost:3000/admin/login

---

## 📞 Quick Reference

| Feature | URL | Command |
|---------|-----|---------|
| Eureka Dashboard | http://localhost:8761 | Visit in browser |
| Frontend | http://localhost:3000 | Visit in browser |
| Health Check | http://localhost:8080/actuator/health | `curl http://localhost:8080/actuator/health` |
| Get Flights | http://localhost:8080/api/v1/flights | `curl http://localhost:8080/api/v1/flights` |
| Add Flight | POST http://localhost:8080/api/v1/flights | See FLIGHT_API_POSTMAN.json |
| Login | POST http://localhost:8080/api/v1/auth/login | See FLIGHT_API_POSTMAN.json |

---

## 📚 Detailed Service Guides

For more information about each service:

- 🔵 **Eureka**: [SERVICE_EUREKA.md](SERVICE_EUREKA.md)
- 🔵 **Auth Service**: [SERVICE_AUTH.md](SERVICE_AUTH.md)
- 🟢 **Flight Service**: [SERVICE_FLIGHT.md](SERVICE_FLIGHT.md)
- 🟠 **API Gateway**: [SERVICE_GATEWAY.md](SERVICE_GATEWAY.md)
- 🟣 **Frontend**: [SERVICE_FRONTEND.md](SERVICE_FRONTEND.md)

---

## 🎉 System Ready!

Once all 5 services are running:

✅ Backend fully operational  
✅ Frontend accessible  
✅ APIs responding  
✅ Database connected  
✅ Services discovering each other  

**You're ready to:**
- 🔐 Login as admin
- ✈️ Create flights
- 🛫 Book flights
- 💳 Process payments
- 📧 Send notifications

---

## 💡 Tips

1. **Keep all 5 terminals visible** - monitor all services simultaneously
2. **Check logs for errors** - easier to debug with live logs
3. **Use Eureka dashboard** - verify service health
4. **Browser DevTools** - check network requests on frontend
5. **Wait 15 seconds** - service discovery takes time

---

## 🔄 Daily Startup

After system restart:

**Option 1 (One-click)**:
```bash
START_ALL_SERVICES.bat
```

**Option 2 (Manual - 5 terminals)**:
1. Terminal 1: `cd backend\service-registry && mvn spring-boot:run`
2. Terminal 2: `cd backend\auth-service && mvn spring-boot:run`
3. Terminal 3: `cd backend\flight-service && mvn spring-boot:run`
4. Terminal 4: `cd backend\api-gateway && mvn spring-boot:run`
5. Terminal 5: `cd frontend && npm run dev`

**Total time**: 30-50 seconds until system is ready

---

## 📖 Additional Resources

- [COMPLETE_STARTUP_GUIDE.md](COMPLETE_STARTUP_GUIDE.md) - Step-by-step guide
- [FLIGHT_API_POSTMAN.json](FLIGHT_API_POSTMAN.json) - API testing collection
- [FLIGHT_API_CURL_COMMANDS.sh](FLIGHT_API_CURL_COMMANDS.sh) - cURL examples
- [FINAL_STATUS.md](FINAL_STATUS.md) - Current system status

---

**Skyline Airways Microservices Architecture** ✈️

All services running → All systems GO! 🚀
