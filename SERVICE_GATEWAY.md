# 🟠 API Gateway (Port 8080)

## Overview
The **API Gateway** is the central entry point for all API requests. It:
- Routes requests to appropriate microservices
- Validates JWT tokens
- Handles CORS
- Provides a single API endpoint for the frontend
- Acts as a reverse proxy

## Dependencies
- ✅ Eureka must be running (on port 8761)
- ✅ Auth Service must be running (on port 8085)
- ✅ Flight Service must be running (on port 8082)
- ✅ Java 17+ installed

---

## ✅ Startup Instructions

### Command to Run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\api-gateway
mvn clean install
mvn spring-boot:run
```

### Step-by-Step:

1. Open **Command Prompt** or **PowerShell** (Terminal 4)
2. Make sure Eureka is running (Terminal 1)
3. Make sure Auth Service is running (Terminal 2)
4. Make sure Flight Service is running (Terminal 3)
5. Copy and paste the above command
6. Wait for output: `Started ApiGatewayApplication in X.XXX seconds`
7. Check logs for: `Registering instance...with status UP`

---

## 📊 Expected Output

```
[main] org.springframework.cloud.gateway.config.GatewayAutoConfiguration : Initializing Spring Cloud Gateway

[main] org.springframework.cloud.gateway.route.RouteDefinitionRouteLocator : Routes locator initialized

[main] org.springframework.boot.StartupInfoLogger : Started ApiGatewayApplication in 5.234 seconds (JVM running for 6.567)

[main] com.netflix.discovery.DiscoveryClient : Registering instance HMACHINE:api-gateway:8080 with status UP
[main] com.netflix.discovery.DiscoveryClient : Discovery Client initialized at timestamp 1715000000000
```

---

## 🔍 Verification

### 1. Check Console
Should show: **"Started ApiGatewayApplication"**  
And: **"Registering instance...with status UP"**

### 2. Verify in Eureka Dashboard
```
http://localhost:8761
```
You should see:
```
Application: API-GATEWAY
  Instance: HMACHINE:api-gateway:8080
  Status: UP
```

### 3. Check Health Endpoint
```bash
curl http://localhost:8080/actuator/health
```

Expected response:
```json
{
  "status": "UP"
}
```

### 4. Test Gateway Routing
```bash
curl http://localhost:8080/api/v1/flights
```

Expected: Array of flights (empty if none created)

---

## 📝 Configuration File

**Location**: `backend/api-gateway/src/main/resources/application.yml`

**Key Settings**:
```yaml
server:
  port: 8080

spring:
  application:
    name: api-gateway
  
  cloud:
    gateway:
      routes:
        - id: flight-service
          uri: lb://FLIGHT-SERVICE
          predicates:
            - Path=/api/v1/flights/**
          filters:
            - StripPrefix=2
      
        - id: auth-service
          uri: lb://AUTH-SERVICE
          predicates:
            - Path=/api/v1/auth/**
          filters:
            - StripPrefix=2
      
      default-filters:
        - name: RequestLogger
        - name: AuthenticationFilter

eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka
    registry-fetch-interval-seconds: 5
  instance:
    lease-renewal-interval-in-seconds: 5
    prefer-ip-address: false
```

---

## 🎯 Routing Overview

The API Gateway routes requests like this:

```
Request from Frontend
        ↓
    http://localhost:8080/api/v1/flights
        ↓
    [API Gateway - Port 8080]
        ↓
    Routes to FLIGHT-SERVICE (Port 8082)
        ↓
    http://localhost:8082/flights
        ↓
    Response back through Gateway
        ↓
    Frontend displays data
```

### Configured Routes:

| Request Path | Routes To | Microservice |
|---|---|---|
| `/api/v1/flights/**` | `lb://FLIGHT-SERVICE:8082` | Flight Service |
| `/api/v1/auth/**` | `lb://AUTH-SERVICE:8085` | Auth Service |

**lb://** = Load Balancer via Eureka (automatic service discovery)

---

## 🚀 How Gateway Finds Services

1. **Service Registration**: Each microservice registers with Eureka (port 8761)
2. **Discovery**: Gateway queries Eureka for available services
3. **Routing**: Gateway routes requests using service names (FLIGHT-SERVICE, AUTH-SERVICE)
4. **Load Balancing**: If multiple instances, gateway load-balances requests

---

## 🔐 Security

### JWT Token Validation

All requests through gateway are validated:

```bash
# Without token = 403 Forbidden
curl http://localhost:8080/api/v1/flights/1

# With valid token = 200 OK
curl http://localhost:8080/api/v1/flights/1 \
  -H "Authorization: Bearer <token>"
```

### CORS Handling

Frontend can request from gateway without CORS issues:

```javascript
// Frontend (http://localhost:3000) can call:
fetch('http://localhost:8080/api/v1/flights', {
  headers: { 'Authorization': 'Bearer token...' }
})
```

---

## ⚠️ Troubleshooting

### Port 8080 Already in Use

```bash
# Find process using port 8080
netstat -ano | findstr :8080

# Kill the process (Windows)
taskkill /PID <PID_NUMBER> /F
```

### Gateway Returns 503 Service Unavailable

**Cause**: Backend services not registered with Eureka yet

**Solution**:
1. Check all services are running
2. Check Eureka dashboard - all services showing UP?
3. Wait 10-15 seconds for discovery
4. Restart gateway

### Gateway Returns 404 Not Found

**Cause**: Request path doesn't match route

**Check**:
- Path matches `/api/v1/flights/**`?
- Service is discoverable in Eureka?
- Service is UP?

### Request Hangs (No Response)

**Cause**: Backend service not responding

**Check**:
- Is flight-service running?
- Is auth-service running?
- Are they registered in Eureka?
- Check service logs for errors

### Gateway Slow to Respond

**Cause**: Service discovery cache needs refresh

**Solution**:
- Wait 5-10 seconds (Eureka refresh interval)
- Check network connectivity
- Restart gateway if persistent

---

## 🔄 Request Flow Example

### Create Flight Request:

```
1. Frontend sends:
   POST http://localhost:8080/api/v1/flights
   Body: {flightNumber: "SG101", ...}

2. API Gateway receives request
   ↓
3. Gateway checks route: /api/v1/flights/** → FLIGHT-SERVICE
   ↓
4. Gateway queries Eureka: Where is FLIGHT-SERVICE?
   ↓ 
5. Eureka responds: http://localhost:8082
   ↓
6. Gateway forwards request to Flight Service
   ↓
7. Flight Service processes and returns response
   ↓
8. Gateway forwards response back to Frontend
   ↓
9. Frontend receives 201 Created with flight data
```

---

## 🔍 Gateway Filters

### Built-in Filters:

1. **StripPrefix=2**: Removes first 2 path segments
   - Input: `/api/v1/flights`
   - After StripPrefix: `/flights`
   - Sent to service: `/flights`

2. **RequestLogger**: Logs all requests and responses
   - Request details logged to console
   - Response status logged
   - Useful for debugging

3. **AuthenticationFilter**: Validates JWT tokens
   - Checks Authorization header
   - Validates token signature
   - Returns 403 if invalid

---

## 📊 Lifecycle

| Stage | Status | Action |
|-------|--------|--------|
| Before Start | ⭕ Down | All 3 services running? |
| Starting | 🟡 Loading | Connecting to Eureka |
| Running | 🟢 Up | Ready to route requests |
| Stopping | 🟡 Shutting down | Deregistering from Eureka |
| After Stop | ⭕ Down | Cannot route requests |

---

## 🚀 After API Gateway Starts

Continue with:
1. ✅ Eureka running
2. ✅ Auth Service running
3. ✅ Flight Service running
4. ✅ API Gateway running
5. ⏳ Start Frontend (Port 3000)

---

## 📌 Important Notes

- ✅ Central entry point for all API calls
- ✅ Uses Eureka for dynamic service discovery
- ✅ Automatically handles service failures
- ✅ Provides single URL for frontend: `http://localhost:8080`
- ✅ JWT validation on all requests
- ✅ CORS pre-configured for frontend

---

## 🧪 Testing Gateway

### 1. Test Flights Route (No Auth Required for GET)

```bash
curl http://localhost:8080/api/v1/flights \
  -H "Authorization: Bearer <token>"
```

Expected: Array of flights

### 2. Test Create Flight

```bash
curl -X POST http://localhost:8080/api/v1/flights \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{...flight data...}'
```

Expected: `201 Created`

### 3. Test Gateway Health

```bash
curl http://localhost:8080/actuator/health
```

Expected: `{"status":"UP"}`

### 4. Test Without Token (Should Fail)

```bash
curl -X DELETE http://localhost:8080/api/v1/flights/1
```

Expected: `403 Forbidden` or `401 Unauthorized`

---

## 📁 Project Structure

```
api-gateway/
├── pom.xml                 (Dependencies)
├── src/main/
│   ├── java/
│   │   └── com/skyline/gateway/
│   │       ├── ApiGatewayApplication.java
│   │       ├── config/          (Gateway routing config)
│   │       ├── filter/          (Custom filters)
│   │       ├── security/        (JWT validation)
│   │       └── exception/       (Error handling)
│   └── resources/
│       └── application.yml      (Configuration)
└── target/                (Compiled code)
```

---

## ✨ Key Features

### Service Discovery
- Automatically discovers services registered in Eureka
- No hardcoded service URLs
- Dynamic routing based on service availability

### Load Balancing
- Routes requests to available instances
- Handles service failover
- Distributes load across instances

### Request/Response Filtering
- JWT validation
- CORS handling
- Request/response logging
- Header manipulation

### Resilience
- Timeout handling
- Circuit breaker pattern (with Spring Cloud Circuit Breaker)
- Fallback responses

---

## 🔌 API Endpoints Through Gateway

### Flights API
```
GET    http://localhost:8080/api/v1/flights
POST   http://localhost:8080/api/v1/flights
GET    http://localhost:8080/api/v1/flights/{id}
DELETE http://localhost:8080/api/v1/flights/{id}
POST   http://localhost:8080/api/v1/flights/{id}/seats/occupy
```

### Auth API
```
POST   http://localhost:8080/api/v1/auth/register
POST   http://localhost:8080/api/v1/auth/login
POST   http://localhost:8080/api/v1/auth/refresh
GET    http://localhost:8080/api/v1/auth/profile
POST   http://localhost:8080/api/v1/wallet/add-money
GET    http://localhost:8080/api/v1/wallet/balance
```

---

## 🔧 Custom Filters

### AuthenticationFilter
```java
// Validates JWT token in Authorization header
// Returns 403 if token invalid or missing
// Adds authenticated user info to request context
```

### RequestLogger
```java
// Logs HTTP method, path, and query parameters
// Logs response status code
// Logs execution time
```

---

## 📊 Monitoring

### Health Check Endpoint

```bash
curl http://localhost:8080/actuator/health
```

Response:
```json
{
  "status": "UP",
  "components": {
    "discoveryClient": { "status": "UP" },
    "eurekadiscoveryclient": { "status": "UP" }
  }
}
```

### Gateway Metrics

```bash
curl http://localhost:8080/actuator/metrics
```

Shows:
- Request counts per route
- Response times
- Error rates
- Gateway status

---

## 🚀 Performance Tips

1. **Service Discovery Caching**
   - Eureka caches service locations (registry-fetch-interval: 5s)
   - Reduces lookup time for repeated requests

2. **Connection Pooling**
   - Gateway pools connections to backend services
   - Improves response times

3. **Request Timeouts**
   - Set appropriate timeouts in filters
   - Prevents hanging requests

---

**API Gateway is the backbone of the system!** 🌐
