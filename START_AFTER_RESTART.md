# Skyline Airways Startup Guide

Use this guide after restarting Windows.

## 1) Start MySQL

If MySQL is installed as a Windows service:

```bat
sc query MySQL80
net start "MySQL80"
```

If `net start` says access denied, open **Command Prompt as Administrator** and run it again.

If you want to check whether MySQL is already running:

```bat
sc query MySQL80
```

## 2) Start all services

From the workspace root:

```bat
cd "C:\Users\mithun.mn\Desktop\Skyline"
START_ALL_SERVICES.bat
```

If you want to skip the MySQL pre-check:

```bat
set SKIP_MYSQL_CHECK=1
START_ALL_SERVICES.bat
```

## 3) Manual service start order

If you prefer to start services one by one, use this order:

### Service Registry
```bat
cd "C:\Users\mithun.mn\Desktop\Skyline\backend\service-registry"
mvn spring-boot:run
```

### Auth Service
```bat
cd "C:\Users\mithun.mn\Desktop\Skyline\backend\auth-service"
mvn spring-boot:run
```

### Flight Service
```bat
cd "C:\Users\mithun.mn\Desktop\Skyline\backend\flight-service"
mvn spring-boot:run
```

### API Gateway
```bat
cd "C:\Users\mithun.mn\Desktop\Skyline\backend\api-gateway"
mvn spring-boot:run
```

### Booking Service
```bat
cd "C:\Users\mithun.mn\Desktop\Skyline\backend\booking-service"
.\mvnw.cmd spring-boot:run
```

### Payment Service
```bat
cd "C:\Users\mithun.mn\Desktop\Skyline\backend\payment-service"
mvn spring-boot:run
```

### Frontend
```bat
cd "C:\Users\mithun.mn\Desktop\Skyline\frontend"
npm run dev
```

## Ports

- Service Registry: `8761`
- Auth Service: `8086`
- Flight Service: `8082`
- API Gateway: `8080`
- Frontend: `3000`

## Notes

- Make sure MySQL is running before starting backend services.
- If login or wallet API calls fail, start the `auth-service` first.
- If you modify code later, re-run the relevant `mvn spring-boot:run` or `npm run dev` command.
