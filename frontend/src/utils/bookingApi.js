// Booking API utility for backend integration
const API_BASE_URL = import.meta.env.VITE_API_GATEWAY_BASE_URL || '/api/v1'

// Get auth token from localStorage or sessionStorage
function getAuthToken() {
  return localStorage.getItem('skyline_user_token') || sessionStorage.getItem('skyline_user_token')
}

// Get current user ID from stored name (or from JWT if available)
function getCurrentUserId() {
  // Try to get from JWT token
  const token = getAuthToken()
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.userId || payload.id || payload.sub
    } catch (e) {
      console.error('Error decoding JWT:', e)
    }
  }
  // Fallback - return null, API will handle missing userId
  return null
}

export const bookingApi = {
  // Lock seats for a specific flight
  async lockSeats(flightId, seatNumbers, userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/seats/lock`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify({
          flightId,
          seatNumbers,
          userId
        })
      })
      
      if (!response.ok) {
        throw new Error(`Failed to lock seats: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Error locking seats:', error)
      throw error
    }
  },

  // Release seats
  async releaseSeats(flightId, seatNumbers, userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/seats/release`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify({
          flightId,
          seatNumbers,
          userId
        })
      })
      
      if (!response.ok) {
        throw new Error(`Failed to release seats: ${response.status}`)
      }
    } catch (error) {
      console.error('Error releasing seats:', error)
      throw error
    }
  },

  // Create booking with passenger details
  async createBooking(bookingData) {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify(bookingData)
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Failed to create booking: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Error creating booking:', error)
      throw error
    }
  },

  // Get booking details
  async getBooking(bookingId) {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      })
      
      if (!response.ok) {
        throw new Error(`Failed to fetch booking: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Error fetching booking:', error)
      throw error
    }
  },

  // Get user's bookings
  async getUserBookings(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/bookings/user/${userId}`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      })
      
      if (!response.ok) {
        throw new Error(`Failed to fetch bookings: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Error fetching bookings:', error)
      throw error
    }
  }
}

// Mark as exported if used elsewhere
export { getCurrentUserId }