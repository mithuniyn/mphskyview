# Flight API Testing Guide

## Quick Start

### Option 1: Using Postman (Recommended)

1. **Import Collection**:
   - Open Postman
   - Click `File` → `Import`
   - Select `FLIGHT_API_POSTMAN.json` from this folder
   - Collection will be imported with all endpoints pre-configured

2. **Make Requests**:
   - Expand "Flight Operations" folder
   - Select any endpoint
   - Click "Send" button
   - View response in bottom panel

### Option 2: Using cURL Commands

1. **Open Terminal/CMD**
2. **Copy any command from `FLIGHT_API_CURL_COMMANDS.sh`**
3. **Paste and run in terminal**

Example:
```bash
curl -X GET http://localhost:8080/api/v1/flights
```

---

## API Endpoints

### 1. Create Flight (POST)
**Endpoint**: `POST /api/v1/flights`

**Request Body**:
```json
{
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
      "className": "Business",
      "rows": 4,
      "columnsPerRow": 2
    },
    {
      "classType": "ECONOMY",
      "className": "Economy",
      "rows": 10,
      "columnsPerRow": 6
    }
  ]
}
```

**Success Response** (201 Created):
```json
{
  "id": 1,
  "flightNumber": "SG101",
  "aircraftType": "Boeing 777",
  "totalSeats": 68,
  "baseFare": 5000.00,
  "taxes": 500.00,
  "businessMultiplier": 1.80,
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

### 2. Get All Flights (GET)
**Endpoint**: `GET /api/v1/flights`

**Response**: Array of all flights with seat details

---

### 3. Get Flight by ID (GET)
**Endpoint**: `GET /api/v1/flights/{id}`

**Example**: `GET /api/v1/flights/1`

---

### 4. Delete Flight (DELETE)
**Endpoint**: `DELETE /api/v1/flights/{id}`

**Example**: `DELETE /api/v1/flights/1`

**Response**: 204 No Content (on success)

---

### 5. Occupy Seats (POST)
**Endpoint**: `POST /api/v1/flights/{id}/seats/occupy`

**Request Body**:
```json
{
  "seatNumbers": ["B1A", "B1B", "E1A"]
}
```

**Response**: Updated flight with occupied seats marked as "OCCUPIED"

---

## Airport Codes Reference

| Code | City | Airport |
|------|------|---------|
| DEL | New Delhi | Indira Gandhi Delhi International |
| BOM | Mumbai | Bombay Sahar International |
| BLR | Bengaluru | Kempegowda International |
| HYD | Hyderabad | Rajiv Gandhi International |
| CCU | Kolkata | Netaji Subhas Chandra Bose |
| MAA | Chennai | Chennai International |

---

## Key Features

✅ **Automatic Pricing Calculation**:
- Economy Price = Base Fare + Taxes
- Business Price = (Base Fare × Business Multiplier) + Taxes

✅ **Automatic Seat Generation**:
- Business seats: Prefix "B" (e.g., B1A, B1B, B2A)
- Economy seats: Prefix "E" (e.g., E1A, E1B, E2A)

✅ **Seat Type Classification**:
- WINDOW: First and last columns
- AISLE: Middle columns (if 4+ columns)
- MIDDLE: Center seats

✅ **Database Persistence**:
- Flight details stored in `flights` table
- Seat classes stored in `seat_classes` table
- Seats stored in `seat_class_seats` table
- Foreign key relationships auto-maintained

---

## Troubleshooting

### 500 Internal Server Error
**Cause**: Missing required fields or invalid data

**Solution**: 
- Ensure `departureTime` is in ISO-8601 format (e.g., "2026-05-15T08:00:00Z")
- Ensure `arrivalTime` is after `departureTime`
- Ensure `departureTime` is not in the past
- Verify `rows` and `columnsPerRow` are positive integers

### 400 Bad Request
**Cause**: Malformed JSON or missing fields

**Solution**:
- Validate JSON syntax (use online JSON validator)
- Ensure all required fields are present
- Check field types (numbers vs strings)

### Connection Refused
**Cause**: Gateway or Flight Service not running

**Solution**:
```bash
# Check if services are running:
# - Eureka: http://localhost:8761
# - Gateway: http://localhost:8080/api/v1/flights
# - Flight Service: http://localhost:8082/flights
```

---

## Test Workflow

1. **Create a Flight** (POST)
2. **Verify it was created** (GET all)
3. **Get specific flight** (GET by ID)
4. **Occupy some seats** (POST occupy)
5. **Verify seats updated** (GET by ID again)
6. **Delete flight** (DELETE)
7. **Verify deletion** (GET all - flight should be gone)

---

## Notes

- Admin login credentials (if needed):
  - Username: `MITHUN M N`
  - Password: `Mimmi123`

- All timestamps are in UTC/Zulu time (Z suffix)

- Seat locks expire after 5 minutes

- Frontend at `http://localhost:3000`

- Backend gateway at `http://localhost:8080`
