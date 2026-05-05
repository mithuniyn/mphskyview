/**
 * API Service Configuration
 * Handles routing to different microservices through the API Gateway
 */

const API_GATEWAY_URL = import.meta.env.VITE_API_GATEWAY_URL || '/api'
const AUTH_SERVICE_WALLET_URL = import.meta.env.VITE_AUTH_SERVICE_WALLET_URL || 'http://localhost:8086/api/wallet'

/**
 * Make an API request with error handling
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_GATEWAY_URL}${endpoint}`
  const authToken = localStorage.getItem('skyline_user_token')
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...options.headers
      },
      ...options
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const errorMessage = errorData.message || `API Error: ${response.status}`
      throw new Error(errorMessage)
    }

    return await response.json()
  } catch (error) {
    console.error(`API Request failed: ${endpoint}`, error)
    throw error
  }
}

async function walletRequest(endpoint, options = {}) {
  try {
    return await apiRequest(endpoint, options)
  } catch (error) {
    const directUrl = `${AUTH_SERVICE_WALLET_URL}${endpoint === '/wallet' ? '' : endpoint.replace('/wallet', '')}`
    const authToken = localStorage.getItem('skyline_user_token')
    const response = await fetch(directUrl, {
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(options.headers || {})
      },
      ...options
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      const errorMessage = errorData.message || `API Error: ${response.status}`
      throw new Error(errorMessage)
    }

    return await response.json()
  }
}

/**
 * Seat Management APIs
 */
export const seatApi = {
  lockSeats: async (flightId, seatNumbers, userId) => {
    return apiRequest('/seats/lock', {
      method: 'POST',
      body: JSON.stringify({
        flightId,
        seatNumbers,
        userId
      })
    })
  },

  releaseSeats: async (flightId, seatNumbers, userId) => {
    return apiRequest('/seats/release', {
      method: 'POST',
      body: JSON.stringify({
        flightId,
        seatNumbers,
        userId
      })
    })
  }
}

/**
 * Booking Management APIs
 */
export const bookingApi = {
  createBooking: async (bookingData) => {
    return apiRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    })
  },

  getBooking: async (bookingId) => {
    return apiRequest(`/bookings/${bookingId}`, {
      method: 'GET'
    })
  },

  getUserBookings: async (userId) => {
    return apiRequest(`/bookings/user/${userId}`, {
      method: 'GET'
    })
  }
}

/**
 * Flight Data APIs
 */
export const flightApi = {
  getFlights: async () => {
    return apiRequest('/flights', {
      method: 'GET'
    })
  },

  getFlight: async (flightId) => {
    return apiRequest(`/flights/${flightId}`, {
      method: 'GET'
    })
  },

  createFlight: async (flightData) => {
    return apiRequest('/flights', {
      method: 'POST',
      body: JSON.stringify(flightData)
    })
  },

  deleteFlight: async (flightId) => {
    return apiRequest(`/flights/${flightId}`, {
      method: 'DELETE'
    })
  }
}

/**
 * Payment APIs
 */
export const paymentApi = {
  processPayment: async (bookingId, amount) => {
    return apiRequest('/payments/process', {
      method: 'POST',
      body: JSON.stringify({
        bookingId,
        amount
      })
    })
  }
}

/**
 * Wallet APIs
 */
export const walletApi = {
  getBalance: async () => {
    return walletRequest('/wallet', {
      method: 'GET'
    })
  },

  addMoney: async (amount) => {
    return walletRequest('/wallet/add', {
      method: 'POST',
      body: JSON.stringify({
        amount: parseFloat(amount)
      })
    })
  }
}

export default {
  seatApi,
  bookingApi,
  flightApi,
  paymentApi,
  walletApi
}
