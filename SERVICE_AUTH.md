# 🔵 Auth Service (Port 8085)

## Overview
The **Auth Service** handles:
- User authentication (login/register)
- JWT token generation
- User wallet management
- User profile management

## Dependencies
- ✅ Eureka must be running (on port 8761)
- ✅ MySQL must be running
- ✅ Java 17+ installed

---

## ✅ Startup Instructions

### Command to Run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\backend\auth-service
mvn clean install
mvn spring-boot:run
```

### Step-by-Step:

1. Open **Command Prompt** or **PowerShell** (Terminal 2)
2. Make sure Eureka is already running (Terminal 1)
3. Copy and paste the above command
4. Wait for output: `Started AuthServiceApplication in X.XXX seconds`
5. Check the logs for: `Registering instance HMACHINE:auth-service:8085 with status UP`

---

## 📊 Expected Output

```
[main] org.springframework.data.repository.config.RepositoryConfigurationDelegate : Finished Spring Data repository scanning in 35 ms

[main] liquibase.servicelocator.ServiceLocator : Found 1 Liquibase extension packages configured in META-INF/services/liquibase.ext

[main] com.skyline.auth.AuthServiceApplication : Started AuthServiceApplication in 7.234 seconds (JVM running for 8.456)

[main] com.netflix.discovery.DiscoveryClient : Registering instance HMACHINE:auth-service:8085 with status UP
[main] com.netflix.discovery.DiscoveryClient : Discovery Client initialized at timestamp 1715000000000
```

---

## 🔍 Verification

### 1. Check Console
Should show: **"Started AuthServiceApplication"**  
And: **"Registering instance...with status UP"**

### 2. Verify in Eureka Dashboard
```
http://localhost:8761
```
You should see:
```
Application: AUTH-SERVICE
  Instance: HMACHINE:auth-service:8085
  Status: UP
```

### 3. Check Health Endpoint
```bash
curl http://localhost:8085/actuator/health
```

Expected response:
```json
{
  "status": "UP"
}
```

---

## 📝 Configuration File

**Location**: `backend/auth-service/src/main/resources/application.yml`

**Key Settings**:
```yaml
server:
  port: 8085

spring:
  application:
    name: auth-service
  
  datasource:
    url: jdbc:mysql://localhost:3306/skyline_airways_auth
    username: root
    password: root@39
    driver-class-name: com.mysql.cj.jdbc.Driver
  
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

### API Endpoints (via API Gateway):

```
POST   /api/v1/auth/register      - Register new user
POST   /api/v1/auth/login         - Login user
POST   /api/v1/auth/refresh       - Refresh JWT token
GET    /api/v1/auth/profile       - Get user profile
POST   /api/v1/wallet/add-money   - Add money to wallet
GET    /api/v1/wallet/balance     - Get wallet balance
```

### Database Tables Created:

```sql
- users          (id, username, email, password, wallet_id, created_at)
- wallets        (id, user_id, balance, currency, updated_at)
```

---

## ⚠️ Troubleshooting

### Port 8085 Already in Use

```bash
# Find process using port 8085
netstat -ano | findstr :8085

# Kill the process (Windows)
taskkill /PID <PID_NUMBER> /F
```

### "Failed to register with Eureka"

**Cause**: Eureka not running on port 8761

**Solution**: 
1. Check that Eureka terminal (Terminal 1) is still running
2. If not, start Eureka first
3. Wait 5-10 seconds and check if service registers

### MySQL Connection Error

```
"Can't get a resource, retrying"
```

**Cause**: MySQL not running

**Solution**:
```bash
# Start MySQL (Windows)
net start MySQL80

# Or check status
sc query MySQL80
```

### "Failed to connect to localhost:3306"

**Solution**:
1. Check MySQL is running
2. Check username/password in application.yml
3. Verify database exists: `skyline_airways_auth`

### Slow Startup (30+ seconds)

- This is normal for microservices
- Wait for "Started AuthServiceApplication"
- Takes longer on first run (creates tables)

---

## 🔄 Service Features

### JWT Token Generation

```
Header: Authorization: Bearer <token>
```

- Tokens expire in 24 hours
- Used to authenticate API requests
- API Gateway validates tokens

### Wallet Management

```bash
# Add money to wallet
curl -X POST http://localhost:8085/api/v1/wallet/add-money \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"amount": 5000}'

# Get wallet balance
curl http://localhost:8085/api/v1/wallet/balance \
  -H "Authorization: Bearer <token>"
```

---

## 👤 Test User Credentials

Pre-created in database:

```
Username: MITHUN M N
Email: mithun@skyline.com
Password: Mimmi123
```

You can:
- Use this to login and test
- Create new users via /auth/register endpoint

---

## 📊 Lifecycle

| Stage | Status | Action |
|-------|--------|--------|
| Before Start | ⭕ Down | Eureka running? Yes → Continue |
| Starting | 🟡 Loading | Registering with Eureka |
| Running | 🟢 Up | Can authenticate users |
| Stopping | 🟡 Shutting down | Deregistering from Eureka |
| After Stop | ⭕ Down | Cannot authenticate users |

---

## 🚀 After Auth Service Starts

Continue with:
1. ✅ Eureka running
2. ✅ Auth Service running
3. ⏳ Start Flight Service (Port 8082)
4. ⏳ Start API Gateway (Port 8080)
5. ⏳ Start Frontend (Port 3000)

---

## 📌 Important Notes

- ✅ MUST be running for login/register to work
- ✅ MUST be registered with Eureka before gateway can route auth requests
- ✅ Handles user authentication across the entire system
- ✅ Creates `skyline_airways_auth` database with tables
- ✅ JWT tokens issued by this service

---

## 🔐 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Stateless auth (no sessions)
- CORS enabled for frontend
- 403 Forbidden response for auth failures (prevents browser popup)

---

## 📁 Project Structure

```
auth-service/
├── pom.xml                 (Dependencies)
├── src/main/
│   ├── java/
│   │   └── com/skyline/auth/
│   │       ├── AuthServiceApplication.java
│   │       ├── controller/     (REST endpoints)
│   │       ├── service/        (Business logic)
│   │       ├── repository/     (Database access)
│   │       ├── model/          (Entities)
│   │       ├── security/       (JWT, filters)
│   │       └── config/         (Spring config)
│   └── resources/
│       └── application.yml     (Configuration)
└── target/                (Compiled code)
```

---

## ✨ Key Components

### AuthController
- POST /auth/register
- POST /auth/login
- POST /auth/refresh

### WalletService
- Add money to user wallet
- Get wallet balance
- Update balance

### JwtProvider
- Generate JWT tokens
- Validate tokens
- Extract claims from tokens

### SecurityConfig
- Disable form login (stateless auth)
- Enable JWT authentication
- Configure CORS

---

## 🧪 Testing Auth Service

### 1. Register New User

```bash
curl -X POST http://localhost:8085/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:8085/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "MITHUN M N",
    "password": "Mimmi123"
  }'
```

**Response**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "MITHUN M N",
    "email": "mithun@skyline.com"
  }
}
```

### 3. Add Money to Wallet

```bash
curl -X POST http://localhost:8085/api/v1/wallet/add-money \
  -H "Authorization: Bearer <TOKEN_FROM_LOGIN>" \
  -H "Content-Type: application/json" \
  -d '{"amount": 10000}'
```

---

## 🔧 Common Issues & Solutions

| Issue | Cause | Solution |
|-------|-------|----------|
| Port 8085 in use | Another app using port | Kill process or change port |
| Can't connect to MySQL | MySQL not running | `net start MySQL80` |
| Eureka not registering | Eureka down | Start Eureka first |
| 500 error on login | User not in DB | Create user first or use test user |
| JWT expired | Token too old | Call /auth/refresh endpoint |

---

**Auth Service is critical for user authentication!** 🔐
