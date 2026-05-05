import { describe, it, expect, beforeEach, vi } from 'vitest'
import { paymentApi } from '../utils/paymentApi'

describe('paymentApi', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    window.localStorage.clear()
    window.sessionStorage.clear()
  })

  it('calls the payment status endpoint with the correct path and headers', async () => {
    const token = 'header.payload.signature'
    window.localStorage.setItem('skyline_user_token', token)
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 'SUCCESS' }) })

    await paymentApi.getPaymentStatus(123)

    expect(global.fetch).toHaveBeenCalledWith('/api/v1/payments/booking/123', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
  })

  it('posts payment process requests to the correct endpoint', async () => {
    const token = 'header.payload.signature'
    window.sessionStorage.setItem('skyline_user_token', token)
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 1 }) })

    await paymentApi.processPayment(5, 4999)

    expect(global.fetch).toHaveBeenCalledWith('/api/v1/payments/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ bookingId: 5, amount: 4999 })
    })
  })
})
