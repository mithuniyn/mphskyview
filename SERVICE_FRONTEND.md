# 🟣 Frontend (Port 3000)

## Overview
The **Frontend** is a React application that provides:
- User interface for passengers
- Admin panel for flight management
- Real-time updates
- Responsive design
- JWT token management

## Dependencies
- ✅ API Gateway must be running (on port 8080)
- ✅ All backend services must be running
- ✅ Node.js 16+ installed
- ✅ npm installed

---

## ✅ Startup Instructions

### Command to Run:

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\frontend
npm install
npm run dev
```

### Step-by-Step:

1. Open **Command Prompt** or **PowerShell** (Terminal 5)
2. Make sure API Gateway is running on port 8080 (Terminal 4)
3. Verify backend services running: Eureka (8761), Auth (8085), Flight (8082)
4. Copy and paste the above command
5. Wait for output: `VITE vX.X.X ready in X ms`
6. Browser should open automatically, or visit: **http://localhost:3000**

---

## 📊 Expected Output

```
> vite

VITE v4.5.0  ready in 245 ms

➜  Local:   http://localhost:3000/
➜  press h to show help

[Server running] Ready in 2.34s
[HMR Connected] Hot Module Reloading enabled
```

---

## 🔍 Verification

### 1. Check Console
Should show: **"VITE...ready in...ms"**

### 2. Visit in Browser
```
http://localhost:3000
```

Expected: Skyline Airways homepage loads

### 3. Quick Checks

- ✅ Header loads (Skyline Airways logo)
- ✅ Search flights section visible
- ✅ Footer loads
- ✅ No red errors in browser console

### 4. Check Browser Console
```
No errors, only warnings (if any)
Network tab shows requests to http://localhost:8080/api/v1/...
```

---

## 📝 Configuration Files

### vite.config.mjs

**Location**: `frontend/vite.config.mjs`

**Key Settings**:
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: false,
    open: true
  }
})
```

### API Configuration

**Location**: `frontend/src/utils/apiService.js`

```javascript
const API_BASE_URL = 'http://localhost:8080/api/v1';

const apiService = {
  setAuthToken(token) {
    localStorage.setItem('authToken', token);
  },
  
  getAuthToken() {
    return localStorage.getItem('authToken');
  },
  
  async request(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    const token = this.getAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers
    });
  }
}
```

---

## 🎯 Main Features

### User Pages

```
/                        → Home page
/search-flights          → Search and browse flights
/flight-details/:id      → Flight information and booking
/booking/:flightId       → Seat selection and booking
/payment                 → Payment processing
/confirmation            → Booking confirmation
/reservations            → View user reservations
```

### Admin Pages

```
/admin/login             → Admin authentication
/admin                   → Admin dashboard
/admin/add-flight        → Add new flights
/admin/flights           → Manage flights
/admin/users             → Manage users
/admin/bookings          → View all bookings
```

### Authentication

- Users login with username/email and password
- JWT token stored in localStorage
- Token sent in all API requests
- Automatic token refresh on expiry

---

## 🏗️ Project Structure

```
frontend/
├── index.html                   (Entry point)
├── package.json                 (Dependencies)
├── vite.config.mjs              (Vite configuration)
├── src/
│   ├── main.jsx                 (React entry)
│   ├── App.jsx                  (Main app component)
│   ├── components/
│   │   ├── Header.jsx           (Navigation + Wallet)
│   │   ├── Footer.jsx           (Footer)
│   │   ├── HeroSection.jsx      (Hero banner)
│   │   ├── SearchFilters.jsx    (Search options)
│   │   ├── FlightCard.jsx       (Flight display)
│   │   ├── SeatMap.jsx          (Seat selection)
│   │   ├── Toast.jsx            (Notifications)
│   │   └── admin/               (Admin components)
│   ├── pages/
│   │   ├── Home.jsx             (Homepage)
│   │   ├── SearchFlights.jsx    (Search results)
│   │   ├── FlightDetails.jsx    (Flight info)
│   │   ├── Booking.jsx          (Seat booking)
│   │   ├── Payment.jsx          (Payment)
│   │   ├── Confirmation.jsx     (Confirmation)
│   │   ├── Login.jsx            (Login)
│   │   ├── Register.jsx         (Register)
│   │   ├── Reservations.jsx     (My bookings)
│   │   └── admin/               (Admin pages)
│   ├── styles/
│   │   ├── global.css           (Global styles)
│   │   ├── theme.css            (Color theme)
│   │   ├── auth.css             (Auth pages)
│   │   ├── flights.css          (Flight pages)
│   │   ├── admin.css            (Admin styles)
│   │   └── ...                  (Component styles)
│   └── utils/
│       ├── apiService.js        (API client)
│       ├── flightData.js        (Flight API calls)
│       ├── bookingApi.js        (Booking API calls)
│       └── paymentApi.js        (Payment API calls)
└── public/
    └── images/
        └── destinations/        (Images)
```

---

## 🚀 Running the App

### First Time Run

```bash
cd c:\Users\mithun.mn\Desktop\Skyline\frontend
npm install
npm run dev
```

**Time**: 5-10 minutes (installs dependencies)

### Subsequent Runs

```bash
npm run dev
```

**Time**: 5-10 seconds

### Production Build

```bash
npm run build
npm run preview
```

Creates optimized build in `dist/` folder

---

## 🔐 Authentication

### Login Flow

1. User enters credentials on login page
2. Request sent to `/api/v1/auth/login` via Gateway
3. Backend validates and returns JWT token
4. Token stored in `localStorage`
5. Token added to all subsequent API requests in `Authorization` header

### Token Management

```javascript
// Login
const response = await apiService.request('/auth/login', {
  method: 'POST',
  body: JSON.stringify({username, password})
});
const {token} = await response.json();
apiService.setAuthToken(token);

// Stored automatically in headers
// All future requests include: Authorization: Bearer {token}
```

### Protected Routes

Routes require authentication:

```javascript
const ProtectedRoute = ({children}) => {
  const token = localStorage.getItem('authToken');
  
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  return children;
}
```

---

## 🎨 Styling

### CSS Framework

- Custom CSS with CSS variables
- Bootstrap Icons for icons
- Responsive design (mobile-first)
- Dark/Light theme support (theme.css)

### Theme Colors

```css
:root {
  --primary: #1a5490;      /* Blue */
  --primary-light: #2e7db4;
  --primary-dark: #0d3a5c;
  
  --secondary: #f39c12;    /* Orange */
  --success: #27ae60;      /* Green */
  --danger: #e74c3c;       /* Red */
  --warning: #f39c12;      /* Yellow */
  
  --text: #333;
  --text-light: #666;
  --bg: #f5f5f5;
  --bg-light: #fff;
}
```

---

## 📦 Dependencies

### Important Packages

```json
{
  "react": "^18.2.0",
  "react-router-dom": "^6.11.0",
  "axios": "^1.3.0",
  "vite": "^4.5.0"
}
```

### Key Libraries

- **React**: UI framework
- **React Router**: Client-side routing
- **Axios**: HTTP client (alternative to fetch)
- **Bootstrap Icons**: Icon library
- **Vite**: Build tool and dev server

---

## ⚠️ Troubleshooting

### Port 3000 Already in Use

```bash
# Option 1: Kill process using port
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Option 2: Let Vite use different port
# In vite.config.mjs, change:
# port: 3001
```

### npm install Fails

**Cause**: Node/npm not installed

**Solution**:
```bash
# Download from https://nodejs.org
# Choose LTS version (18+)
# Install and verify:
node -v
npm -v
```

### Module Not Found Error

```
Cannot find module 'react'
```

**Solution**:
```bash
# Reinstall dependencies
rm node_modules package-lock.json
npm install
```

### API Requests Failing (404, 503)

**Check**:
1. Is API Gateway running on 8080?
2. Do backend services show UP in Eureka?
3. Check browser Network tab for actual requests
4. Check Gateway logs for errors

### Hot Module Reloading Not Working

```
[HMR] Failed to import /src/...
```

**Solution**:
1. Browser cache issue: Hard refresh (Ctrl+Shift+R)
2. Save the file again
3. Restart: Press Ctrl+C, run `npm run dev` again

---

## 🧪 Testing Frontend

### 1. Homepage
Visit: **http://localhost:3000**
- Should show hero section
- Search flights section visible
- No console errors

### 2. Login
1. Go to: http://localhost:3000/login
2. Use credentials:
   - Username: `MITHUN M N`
   - Password: `Mimmi123`
3. Should redirect to home page with token stored

### 3. Search Flights
1. After login, go to: http://localhost:3000/search-flights
2. Should display all flights from backend
3. Can filter and sort

### 4. Admin Panel
1. Go to: http://localhost:3000/admin/login
2. Login with admin credentials
3. Can add new flights
4. Can manage existing flights

---

## 🔧 Development Tips

### Enable Debug Logging

Add to apiService.js:
```javascript
if (process.env.NODE_ENV === 'development') {
  console.log('API Request:', endpoint, options);
}
```

### Check Network Requests

Open browser DevTools (F12):
1. Go to Network tab
2. Make API call
3. See request URL, headers, response
4. Check for 403, 404, 503 errors

### React DevTools Extension

Install from Chrome Web Store:
- React Developer Tools
- Allows inspecting components
- View props and state
- Performance debugging

---

## 📊 Folder-by-Folder Explanation

### `/src/components`
Reusable UI components:
- Header (includes wallet)
- Footer
- Navigation
- FlightCard
- SearchFilters
- SeatMap
- Form inputs
- Toast notifications

### `/src/pages`
Full page components:
- Home
- Login/Register
- Search Flights
- Flight Details
- Booking
- Payment
- Confirmation
- Reservations
- Admin pages

### `/src/styles`
CSS files:
- global.css: Common styles
- theme.css: Color schemes
- Component-specific: e.g., flights.css, admin.css

### `/src/utils`
Helper functions:
- apiService.js: API communication
- flightData.js: Flight API calls
- bookingApi.js: Booking operations
- paymentApi.js: Payment operations

### `/public`
Static files:
- Images
- Icons
- Favicon
- Manifest

---

## 🚀 Building for Production

### Development Build (Current)

```bash
npm run dev
# Hot reload enabled, not optimized
```

### Production Build

```bash
npm run build
# Creates optimized dist/ folder
# Can be deployed to server
```

### Preview Production Build

```bash
npm run preview
# Serves the production build locally
```

---

## 🔄 Hot Module Reloading (HMR)

When you save a file, changes appear instantly:

```bash
1. Edit /src/pages/Home.jsx
2. Save file (Ctrl+S)
3. Browser updates automatically
4. No manual refresh needed
```

If HMR fails:
- Check browser console for errors
- Hard refresh: Ctrl+Shift+R
- Restart dev server: Ctrl+C, then `npm run dev`

---

## 📌 Important Notes

- ✅ Must start after all backend services
- ✅ Requires Gateway on port 8080
- ✅ JWT token stored in localStorage
- ✅ CORS pre-configured between frontend and gateway
- ✅ Hot reload during development
- ✅ Responsive design (works on mobile)

---

## 🌐 Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

---

## 🎯 Next Steps After Frontend Starts

1. ✅ All services running and registered
2. ✅ API Gateway routing requests
3. ✅ Frontend loaded at http://localhost:3000
4. 🎉 **System is fully operational!**

---

## 💡 Common Tasks

### Add New Page

1. Create file: `/src/pages/NewPage.jsx`
2. Add route in `/src/App.jsx`
3. Create corresponding CSS: `/src/styles/newpage.css`

### Call API

```javascript
// In component
import { getFlights } from '../utils/flightData.js';

useEffect(() => {
  const flights = await getFlights();
  setFlights(flights);
}, []);
```

### Add CSS Styling

1. Create or edit CSS file
2. Import in component: `import './styles.css'`
3. Use classes in JSX: `className="flight-card"`

### Handle Authentication

```javascript
const token = localStorage.getItem('authToken');
if (!token) {
  navigate('/login'); // Redirect to login
}
```

---

## 🎉 Welcome to Skyline Airways!

Frontend is the user-facing layer of the entire system. All your interactions (searching flights, booking, payments) go through the API Gateway to the backend services.

**Happy Flying!** ✈️
