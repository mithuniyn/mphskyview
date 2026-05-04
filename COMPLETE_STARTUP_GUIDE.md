# 🚀 Skyline Airways - Complete Startup Guide

## Prerequisites

Make sure you have:
- **Java 17+** installed
- **Maven 3.8+** installed  
- **MySQL 8.0+** running on `localhost:3306`
- **Node.js 18+** with npm installed
- All services closed (no existing processes on ports 8761, 8085, 8082, 8080, 3000)

---

## ✅ Step 1: Verify MySQL is Running

```bash
# Check MySQL service status
mysql -u root -p -e "SELECT 1;"

# When prompted for password, enter: root@39
```

**Expected**: Connection successful

---

## ✅ Step 2: Start Services in This Order

### **Terminal 1 - Eureka Service Registry (Port 8761)**
```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\service-registry
mvn clean install
mvn spring-boot:run
```

Wait for: `Eureka started in X seconds`

---

### **Terminal 2 - Auth Service (Port 8085)**
```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\auth-service
mvn clean install
mvn spring-boot:run
```

Wait for:
- `Initialized JPA EntityManagerFactory`
- `Registering application AUTH-SERVICE with eureka`
- `Started AuthServiceApplication in X seconds`

---

### **Terminal 3 - Flight Service (Port 8082)**
```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\flight-service
mvn clean install
mvn spring-boot:run
```

Wait for:
- `Initialized JPA EntityManagerFactory`
- `Registering application FLIGHT-SERVICE with eureka`
- `Started FlightServiceApplication in X seconds`

---

### **Terminal 4 - API Gateway (Port 8080)**
```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\api-gateway
mvn clean install
mvn spring-boot:run
```

Wait for:
- `Started ApiGatewayApplication in X seconds`

---

### **Terminal 5 - Frontend (Port 3000)**
```bash
cd c:\Users\mithun.mn\Desktop\Skyline\frontend
npm install
npm run dev
```

Wait for: `Local:   http://localhost:3000`

---

## 🔍 Verification Checklist

### Check Eureka Dashboard
Open: http://localhost:8761/

You should see:
- ✅ AUTH-SERVICE (UP)
- ✅ FLIGHT-SERVICE (UP)
- ✅ api-gateway (UP)

**If any service is not UP**:
- Check the service's console for errors
- Verify MySQL connection
- Restart the service

---

## 🧪 Test Flight API

### Option 1: Postman
1. Import: `FLIGHT_API_POSTMAN.json`
2. Send "Create Flight" request
3. **Expected**: 201 Created response

### Option 2: Direct API Call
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

**Expected Response** (201 Created):
```json
{
  "id": 1,
  "flightNumber": "SG101",
  "aircraftType": "Boeing 777",
  "totalSeats": 68,
  "baseFare": 5000.00,
  "taxes": 500.00,
  "economyPrice": 5500.00,
  "businessPrice": 9000.00,
  "sourceAirport": "DEL",
  "destinationAirport": "BOM",
  "departureTime": "2026-05-15T08:00:00Z",
  "arrivalTime": "2026-05-15T11:30:00Z",
  "seatClasses": [...]
}
```

---

## 🌐 Test Frontend

1. Open: http://localhost:3000
2. Click "Search Flights" in navbar
3. You should see the flight you created

---

## 🐛 Troubleshooting

### **503 Service Unavailable**
**Cause**: Gateway can't reach a service

**Fix**:
1. Verify all services are running in Eureka dashboard
2. Check service logs for errors
3. Restart the problematic service

### **500 Internal Server Error from Flight API**
**Cause**: Database or data validation issue

**Check**:
1. MySQL is running and database exists
2. All required fields are provided
3. Dates are in ISO-8601 format (e.g., "2026-05-15T08:00:00Z")

### **Cannot Connect to Eureka**
**Cause**: Service Registry not running

**Fix**:
```bash
# Verify service-registry is running on 8761
curl http://localhost:8761/eureka/apps
# Should return XML with registered apps
```

### **Database Connection Failed**
**Cause**: MySQL not running or wrong credentials

**Fix**:
1. Start MySQL service
2. Verify credentials in application.yml files
3. Check database exists: `skyline_airways_auth`

---

## 📊 Service Port Overview

| Service | Port | Status |
|---------|------|--------|
| Eureka Registry | 8761 | http://localhost:8761 |
| Auth Service | 8085 | Internal |
| Flight Service | 8082 | Internal |
| API Gateway | 8080 | http://localhost:8080 |
| Frontend | 3000 | http://localhost:3000 |
| MySQL | 3306 | Internal |

---

## 🔑 Admin Credentials

For admin page (`http://localhost:3000/admin/login`):
- **Username**: MITHUN M N
- **Password**: Mimmi123

---

## 📝 Quick Stop Guide

To stop all services, press `Ctrl + C` in each terminal.

To restart from scratch:
1. Stop all services
2. Close all terminals
3. Scroll up to "Step 1" and follow from top

---

## ✨ All Set!

Your Skyline Airways application is now running! 🎉

- Frontend: http://localhost:3000
- Eureka Dashboard: http://localhost:8761
- API Gateway Base: http://localhost:8080

Happy flying! 🛫
