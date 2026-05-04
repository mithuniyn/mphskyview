# 🟣 Eureka Service Registry (Port 8761)

## Overview
Eureka is the **Service Discovery server** that all other microservices register with. It allows services to find and communicate with each other dynamically.

## Why Start This First?
- All other services need Eureka to register themselves
- Without Eureka, services can't discover each other
- Must be running before starting other services

---

## ✅ Startup Instructions

### Command to Run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\service-registry
mvn clean install
mvn spring-boot:run
```

### Step-by-Step:

1. Open **Command Prompt** or **PowerShell**
2. Copy and paste the above command
3. Wait for output: `Started ServiceRegistryApplication in X.XXX seconds`
4. Open browser to: **http://localhost:8761**

---

## 📊 Expected Output

```
[main] com.netflix.eureka.EurekaServerBootstrap : Setting the eureka configuration..

[main] com.netflix.discovery.DiscoveryClient : Getting all instance registry data from the eureka server
[main] com.netflix.discovery.DiscoveryClient : The response status is 200

[main] org.springframework.boot.StartupInfoLogger : Started ServiceRegistryApplication in 4.562 seconds (JVM running for 5.123)
```

---

## 🔍 Verification

### 1. Check Console Output
Should show: **"Started ServiceRegistryApplication"**

### 2. Visit Dashboard
```
http://localhost:8761
```

**Expected Screen:**
- Red banner saying "EMERGENCY! EUREKA MAY BE INCORRECTLY CONFIGURED!" (ignore this for local dev)
- Text: "Instances currently registered with Eureka"
- Initially shows "No instances available"

### 3. Check Port is Open
```bash
netstat -ano | findstr :8761
```

---

## 📝 Configuration File

**Location**: `backend/service-registry/src/main/resources/application.yml`

**Content**:
```yaml
spring:
  application:
    name: service-registry
  
  jpa:
    hibernate:
      ddl-auto: update

server:
  port: 8761
  servlet:
    context-path: /

eureka:
  instance:
    hostname: localhost
    prefer-ip-address: false
  
  server:
    enable-self-preservation: false
    eviction-interval-timer-in-ms: 3000
```

---

## 🎯 What Happens After It Starts

1. Eureka listens on port 8761
2. Dashboard becomes available at http://localhost:8761
3. All other services will register themselves here (once started)
4. Services use Eureka to discover each other
5. API Gateway uses Eureka to route requests

---

## ⚠️ Troubleshooting

### Port 8761 Already in Use

```bash
# Find process using port 8761
netstat -ano | findstr :8761

# Kill the process (Windows)
taskkill /PID <PID_NUMBER> /F
```

### Maven Not Found

```bash
# Check Maven installation
mvn -v

# If not found, install Maven or add to PATH
```

### Startup Takes Too Long

- This is normal, can take 5-10 seconds
- Wait until you see "Started ServiceRegistryApplication"

### Dashboard Not Loading

- Give it 10 seconds to fully initialize
- Refresh the browser page
- Check browser console for errors

---

## 🔄 Lifecycle

| Stage | Status | Action |
|-------|--------|--------|
| Before Start | ⭕ Down | Run Maven command |
| Starting | 🟡 Loading | Wait 5-10 seconds |
| Running | 🟢 Up | Other services can register |
| Stopping | 🟡 Shutting down | Press Ctrl+C |
| After Stop | ⭕ Down | Other services lose discovery |

---

## 📊 Dashboard Features

Once running, the dashboard shows:

- **Application**: Services registered with Eureka
- **Instances**: Each instance of a service
- **Status**: UP, DOWN, OUT_OF_SERVICE
- **Last 10 seconds**: Instance updates
- **General Info**: System and Git commit info

---

## 🚀 Dependencies

| Dependency | Purpose |
|---|---|
| Spring Cloud Eureka Server | Service registry |
| Spring Boot | Framework |
| Java | Runtime |

---

## 📌 Important Notes

- ✅ MUST start before other services
- ✅ Run this in a SEPARATE terminal/window
- ✅ Keep running while using the application
- ✅ Don't close this terminal until you're done
- ✅ If Eureka stops, other services can't communicate

---

## ✨ Next Steps

After Eureka is **UP and running**:

1. Start Auth Service (Port 8085)
2. Start Flight Service (Port 8082)
3. Start API Gateway (Port 8080)
4. Start Frontend (Port 3000)

Check Eureka dashboard after each service starts - you should see them appear in the list.

---

**Once started**, services will appear in the dashboard like this:

```
Application: AUTH-SERVICE
  Instances: 1
    Status: UP
    Port: 8085

Application: FLIGHT-SERVICE
  Instances: 1
    Status: UP
    Port: 8082

Application: API-GATEWAY
  Instances: 1
    Status: UP
    Port: 8080
```
