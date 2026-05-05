// Payment API utility for backend integration
const API_BASE_URL = import.meta.env.VITE_API_GATEWAY_BASE_URL || '/api/v1'

// Get auth token from localStorage or sessionStorage
function getAuthToken() {
  return localStorage.getItem('skyline_user_token') || sessionStorage.getItem('skyline_user_token')
}

export const paymentApi = {
  // Process payment for a booking
  async processPayment(bookingId, amount) {
    try {
      const response = await fetch(`${API_BASE_URL}/payments/process`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify({
          bookingId,
          amount
        })
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `Payment failed: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Error processing payment:', error)
      throw error
    }
  },

  // Get payment status for a booking
  async getPaymentStatus(bookingId) {
    try {
      const response = await fetch(`${API_BASE_URL}/payments/booking/${bookingId}`, {
        headers: {
          'Authorization': `Bearer ${getAuthToken()}`
        }
      })
      
      if (!response.ok) {
        throw new Error(`Failed to fetch payment status: ${response.status}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error('Error fetching payment status:', error)
      throw error
    }
  }
}