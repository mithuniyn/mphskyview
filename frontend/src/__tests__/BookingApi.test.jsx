import { describe, it, expect, beforeEach, vi } from 'vitest'
import { bookingApi, getCurrentUserId } from '../utils/bookingApi'

describe('bookingApi', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  it('reads the current user id from a stored JWT in sessionStorage', () => {
    const payload = { userId: 42 }
    const token = `header.${btoa(JSON.stringify(payload))}.signature`
    window.sessionStorage.setItem('skyline_user_token', token)

    expect(getCurrentUserId()).toBe(42)
  })

  it('calls the correct bookings endpoint with Authorization header', async () => {
    const response = { ok: true, json: async () => [] }
    const tokenPayload = { userId: 99 }
    const token = `header.${btoa(JSON.stringify(tokenPayload))}.signature`
    window.localStorage.setItem('skyline_user_token', token)

    global.fetch = vi.fn().mockResolvedValue(response)

    await bookingApi.getUserBookings(99)

    expect(global.fetch).toHaveBeenCalledWith('/api/v1/bookings/user/99', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  })
})
