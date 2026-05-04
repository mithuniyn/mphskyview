import React, { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { paymentApi } from '../utils/paymentApi'
import { useToast } from '../components/ToastProvider'
import '../styles/flights.css'

export default function Payment() {
  const { bookingId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { addToast } = useToast()
  
  const [processing, setProcessing] = useState(false)
  const [bookingData] = useState(location.state?.bookingData || null)
  const [paymentStatus, setPaymentStatus] = useState(null)

  useEffect(() => {
    if (!bookingData) {
      addToast('Booking data not found. Redirecting...', 'error', 3000)
      setTimeout(() => navigate('/flights'), 2000)
    }
  }, [bookingData, navigate, addToast])

  const handleProcessPayment = async () => {
    try {
      setProcessing(true)
      const payment = await paymentApi.getPaymentStatus(bookingId)
      if (!payment || (payment.status !== 'SUCCESS' && payment.status !== 'COMPLETED')) {
        throw new Error('Payment is not completed for this booking')
      }

      setPaymentStatus('success')
      addToast('✓ Payment verified successfully! Your booking is confirmed.', 'success', 5000)
      
      setTimeout(() => {
        navigate(`/confirmation/${bookingId}`, { state: { bookingData, payment } })
      }, 2000)
    } catch (error) {
      setPaymentStatus('failed')
      addToast(`Payment failed: ${error.message}`, 'error', 5000)
    } finally {
      setProcessing(false)
    }
  }

  const handleCancelPayment = () => {
    addToast('Booking cancelled. Releasing seats...', 'info', 3000)
    setTimeout(() => navigate('/flights'), 2000)
  }

  if (!bookingData) {
    return (
      <section className="page payment container">
        <div className="loading-message">
          <div className="spinner"></div>
          <p>Loading payment details...</p>
        </div>
      </section>
    )
  }

  return (
    <section className="page payment container">
      <div className="payment-container">
        <h1>Payment</h1>
        
        <div className="payment-card" style={{ maxWidth: '600px', margin: '40px auto' }}>
          <div className="card-header" style={{ background: 'linear-gradient(135deg, #1F4DA0 0%, #D4AF37 100%)', padding: '30px', borderRadius: '12px 12px 0 0', color: 'white', textAlign: 'center' }}>
            <h2 style={{ margin: '0 0 10px 0', fontSize: '1.8rem' }}>Complete Your Booking</h2>
            <p style={{ margin: 0, opacity: 0.9 }}>Booking ID: <strong>#{bookingId}</strong></p>
          </div>

          <div className="card-body" style={{ padding: '30px', background: 'white', borderRadius: '0 0 12px 12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            
            {/* Booking Summary */}
            <div className="summary-section" style={{ marginBottom: '30px', paddingBottom: '20px', borderBottom: '2px solid #f0f0f0' }}>
              <h3 style={{ color: '#1F4DA0', marginBottom: '15px' }}>Booking Summary</h3>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#666' }}>Passenger Name:</span>
                  <strong style={{ color: '#333' }}>{bookingData.passengerName}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#666' }}>Email:</span>
                  <strong style={{ color: '#333' }}>{bookingData.passengerEmail}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#666' }}>Seats:</span>
                  <strong style={{ color: '#1F4DA0', fontSize: '1.1rem' }}>{bookingData.seatNumbers.join(', ')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#666' }}>Meal Preference:</span>
                  <strong style={{ color: '#333' }}>{bookingData.mealPreference || 'None'}</strong>
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="pricing-section" style={{ marginBottom: '30px', paddingBottom: '20px', borderBottom: '2px solid #f0f0f0' }}>
              <h3 style={{ color: '#1F4DA0', marginBottom: '15px' }}>Payment Details</h3>
              <div style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', paddingBottom: '12px', borderBottom: '1px solid #ddd' }}>
                  <span style={{ color: '#666' }}>Number of Seats:</span>
                  <strong style={{ color: '#333' }}>{bookingData.seatNumbers.length} × ₹{(bookingData.totalAmount / bookingData.seatNumbers.length).toLocaleString('en-IN')}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '0' }}>
                  <span style={{ color: '#333', fontSize: '1.1rem', fontWeight: '700' }}>Total Amount:</span>
                  <strong style={{ color: '#D4AF37', fontSize: '1.5rem' }}>₹ {bookingData.totalAmount.toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>

            {/* Payment Status */}
            {paymentStatus === 'success' && (
              <div style={{ background: '#d4edda', border: '1px solid #c3e6cb', color: '#155724', padding: '15px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>
                <strong>✓ Payment Successful!</strong>
                <p style={{ margin: '8px 0 0 0', fontSize: '0.9rem' }}>Your booking has been confirmed. Redirecting...</p>
              </div>
            )}

            {paymentStatus === 'failed' && (
              <div style={{ background: '#f8d7da', border: '1px solid #f5c6cb', color: '#721c24', padding: '15px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>
                <strong>✗ Payment Failed!</strong>
                <p style={{ margin: '8px 0 0 0', fontSize: '0.9rem' }}>Please try again or contact support.</p>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <button
                onClick={handleCancelPayment}
                disabled={processing}
                style={{
                  background: '#f8f9fa',
                  border: '2px solid #ddd',
                  color: '#333',
                  padding: '14px 20px',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: processing ? 'not-allowed' : 'pointer',
                  opacity: processing ? 0.6 : 1,
                  transition: 'all 0.3s ease'
                }}
              >
                Cancel Booking
              </button>
              
              <button
                onClick={handleProcessPayment}
                disabled={processing}
                style={{
                  background: processing ? '#ccc' : 'linear-gradient(135deg, #1F4DA0 0%, #D4AF37 100%)',
                  border: 'none',
                  color: 'white',
                  padding: '14px 20px',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  fontWeight: '700',
                  cursor: processing ? 'not-allowed' : 'pointer',
                  opacity: processing ? 0.6 : 1,
                  transition: 'all 0.3s ease'
                }}
              >
                {processing ? '⏳ Verifying...' : '✓ Verify Payment'}
              </button>
            </div>

            <p style={{ textAlign: 'center', marginTop: '20px', color: '#999', fontSize: '0.85rem' }}>
              🔒 Your payment is secure and encrypted
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
