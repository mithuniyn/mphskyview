import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { fetchFlight } from '../utils/flightData'
import { seatApi, bookingApi } from '../utils/apiService'
import SeatMap from '../components/SeatMap'
import PassengerForm from '../components/PassengerForm'
import { useToast } from '../components/ToastProvider'

export default function FlightDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToast } = useToast()
  
  const [flight, setFlight] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedSeats, setSelectedSeats] = useState([])
  const [processingBooking, setProcessingBooking] = useState(false)
  const [currentStep, setCurrentStep] = useState('details') // details, seats, passenger

  const sortedSeatClasses = [...(flight?.seatClasses || [])].sort((a, b) => {
    const order = { BUSINESS: 0, ECONOMY: 1 }
    return (order[a.classType] ?? 2) - (order[b.classType] ?? 2)
  })

  const economySeatClass = sortedSeatClasses.find((seatClass) => seatClass.classType === 'ECONOMY')
  const businessSeatClass = sortedSeatClasses.find((seatClass) => seatClass.classType === 'BUSINESS')
  const economyPrice = Number(flight?.economyPrice ?? economySeatClass?.pricePerSeat ?? 0)
  const businessPrice = Number(flight?.businessPrice ?? businessSeatClass?.pricePerSeat ?? 0)
  const allSeats = sortedSeatClasses.flatMap((seatClass) => seatClass.seats || [])
  const bookedSeats = allSeats.filter((seat) => seat.seatStatus === 'OCCUPIED')
  const availableSeats = allSeats.filter((seat) => seat.seatStatus !== 'OCCUPIED')
  const totalSeats = allSeats.length || Number(flight?.totalSeats || 0)
  const serviceLabels = [
    ['meals', 'Meals'],
    ['wifi', 'WiFi'],
    ['baggage', 'Extra Baggage'],
    ['entertainment', 'Entertainment'],
    ['priorityBoarding', 'Priority Boarding'],
  ]
  const availableServices = serviceLabels.filter(([key]) => Boolean(flight?.services?.[key]))

  useEffect(() => {
    const loadFlight = async () => {
      try {
        setLoading(true)
        const flightData = await fetchFlight(id)
        setFlight(flightData)
      } catch (err) {
        setError(err.message || 'Failed to load flight details')
        addToast('Failed to load flight details', 'error', 4000)
      } finally {
        setLoading(false)
      }
    }

    loadFlight()
    window.scrollTo(0, 0)
  }, [id, addToast])

  const formatTime = (timeStr) => {
    if (!timeStr) return '--:--'
    try {
      return new Date(timeStr).toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      })
    } catch {
      return timeStr
    }
  }

  const formatDate = (timeStr) => {
    if (!timeStr) return '--'
    try {
      return new Date(timeStr).toLocaleDateString('en-IN', { 
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    } catch {
      return timeStr
    }
  }

  const getDuration = (departure, arrival) => {
    if (!departure || !arrival) return 'N/A'
    try {
      const dep = new Date(departure)
      const arr = new Date(arrival)
      if (isNaN(dep.getTime()) || isNaN(arr.getTime())) return 'N/A'
      const diff = arr - dep
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      return `${hours}h ${minutes}m`
    } catch {
      return 'N/A'
    }
  }

  const handleStartBooking = () => {
    setCurrentStep('seats')
    addToast('Select your seats to continue', 'info', 3000)
  }

  const handleSeatsSelected = (seats) => {
    setSelectedSeats(seats)
    setCurrentStep('passenger')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePassengerSubmit = async (passengerData) => {
    try {
      setProcessingBooking(true)
      const userId = localStorage.getItem('skyline_user_id') || '0'
      
      // Lock the seats first
      try {
        await seatApi.lockSeats(flight.id, selectedSeats, userId)
      } catch (err) {
        addToast('Failed to lock seats. Please try again.', 'error', 4000)
        throw err
      }

      // Calculate total amount
      let totalAmount = 0
      selectedSeats.forEach(seatNumber => {
        const classInfo = flight.seatClasses?.find(sc => {
          const prefix = sc.classType === 'ECONOMY' ? 'E' : 'B'
          return seatNumber.startsWith(prefix)
        })
        if (classInfo) {
          totalAmount += Number(classInfo.pricePerSeat || 0)
        }
      })

      // Create booking
      const bookingData = await bookingApi.createBooking({
        flightId: flight.id,
        userId: userId,
        seatNumbers: selectedSeats,
        passengerName: passengerData.fullName,
        passengerEmail: passengerData.email,
        passengerPhone: passengerData.phone,
        passengerAge: parseInt(passengerData.age),
        aadhaarNumber: passengerData.aadhaarNumber,
        mealPreference: passengerData.mealPreference,
        additionalPassengers: passengerData.additionalPassengers || [],
        wheelchairAssistance: passengerData.wheelchairAssistance,
        totalAmount
      })

      const bookingDataWithPassengers = {
        ...bookingData,
        additionalPassengers: passengerData.additionalPassengers || []
      }

      addToast('Booking created successfully! Proceeding to payment...', 'success', 3000)
      
      // Navigate to payment page
      setTimeout(() => {
        navigate(`/payment/${bookingData.id}`, { state: { bookingData: bookingDataWithPassengers } })
      }, 1000)
    } catch (err) {
      addToast(err.message || 'Failed to complete booking', 'error', 4000)
      setCurrentStep('passenger')
    } finally {
      setProcessingBooking(false)
    }
  }

  const handleBackStep = () => {
    if (currentStep === 'passenger') {
      setCurrentStep('seats')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else if (currentStep === 'seats') {
      setCurrentStep('details')
      setSelectedSeats([])
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (loading) {
    return (
      <section className="page flight-details container">
        <div className="loading-message">
          <div className="spinner"></div>
          <p>Loading flight details...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="page flight-details container">
        <div className="error-message">
          <h2>Oops!</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/flights')} className="btn btn-primary">
            Back to All Flights
          </button>
        </div>
      </section>
    )
  }

  if (!flight) {
    return (
      <section className="page flight-details container">
        <div className="error-message">
          <h2>Flight Not Found</h2>
          <p>The flight you're looking for doesn't exist.</p>
          <button onClick={() => navigate('/flights')} className="btn btn-primary">
            Back to All Flights
          </button>
        </div>
      </section>
    )
  }

  // Render details step
  if (currentStep === 'details') {
    return (
      <section className="page flight-details container">
        <button onClick={() => navigate('/flights')} className="back-link">
          ← Back to Flights
        </button>

        <div className="flight-details-hero fade-in">
          <div className="flight-image-container">
            <img 
              src={flight.flightImage || 'https://images.unsplash.com/photo-1606148291147-a3a89b5d27e6?w=800&h=400&fit=crop'} 
              alt={flight.flightNumber}
              className="flight-detail-image"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1606148291147-a3a89b5d27e6?w=800&h=400&fit=crop'
              }}
            />
          </div>

          <div className="flight-details-main">
            <div className="flight-header">
              <div>
                <h1>{flight.flightNumber}</h1>
                <p className="aircraft-type">{flight.aircraftType}</p>
              </div>
              <div className="flight-badge">Premium Airline</div>
            </div>

            <div className="route-section">
              <div className="route-segment">
                <div className="airport-info">
                  <div className="airport-code">{flight.sourceAirport}</div>
                  <div className="time">{formatTime(flight.departureTime)}</div>
                  <div className="date">{formatDate(flight.departureTime)}</div>
                </div>
              </div>

              <div className="route-divider">
                <div className="duration-info">
                  <span>{getDuration(flight.departureTime, flight.arrivalTime)}</span>
                  <svg viewBox="0 0 100 20" className="route-line">
                    <line x1="0" y1="10" x2="100" y2="10" stroke="var(--royal-gold)" strokeWidth="2"/>
                    <polygon points="100,10 90,5 90,15" fill="var(--royal-gold)"/>
                  </svg>
                </div>
              </div>

              <div className="route-segment">
                <div className="airport-info">
                  <div className="airport-code">{flight.destinationAirport}</div>
                  <div className="time">{formatTime(flight.arrivalTime)}</div>
                  <div className="date">{formatDate(flight.arrivalTime)}</div>
                </div>
              </div>
            </div>

            <div className="seat-classes-info">
              <h3>Available Seat Classes</h3>
              <div className="classes-grid">
                {sortedSeatClasses
                  .filter((seatClass) => {
                    // hide economy entries with zero price (these are often placeholders)
                    if ((seatClass.classType === 'ECONOMY') && Number(seatClass.pricePerSeat || 0) === 0) return false
                    return true
                  })
                  .map((seatClass, index) => (
                  <div key={index} className="class-card">
                    <div className="class-name">{seatClass.className}</div>
                    <div className="class-details">
                      <div className="detail-row">
                        <span className="label">Total Seats:</span>
                        <span className="value">{seatClass.totalSeats}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Booked Seats:</span>
                        <span className="value">{(seatClass.seats || []).filter((seat) => seat.seatStatus === 'OCCUPIED').length}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Available Seats:</span>
                        <span className="value">{(seatClass.seats || []).filter((seat) => seat.seatStatus !== 'OCCUPIED').length}</span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Price per Seat:</span>
                        <span className="price-value">₹{Number(seatClass.pricePerSeat || 0).toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="seat-classes-info">
              <h3>Flight Summary</h3>
              <div className="classes-grid">
                <div className="class-card">
                  <div className="class-name">Seat Inventory</div>
                  <div className="class-details">
                    <div className="detail-row"><span className="label">Total:</span><span className="value">{totalSeats}</span></div>
                    <div className="detail-row"><span className="label">Booked:</span><span className="value">{bookedSeats.length}</span></div>
                    <div className="detail-row"><span className="label">Available:</span><span className="value">{availableSeats.length}</span></div>
                  </div>
                </div>
                <div className="class-card">
                  <div className="class-name">Services</div>
                  <div className="class-details">
                    {availableServices.length > 0 ? availableServices.map(([key, label]) => (
                      <div key={key} className="detail-row">
                        <span className="label">{label}</span>
                        <span className="value">Included</span>
                      </div>
                    )) : (
                      <div className="detail-row"><span className="label">Services</span><span className="value">None listed</span></div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flight-actions">
              <button 
                onClick={() => navigate('/flights')} 
                className="btn btn-secondary"
              >
                ← View Other Flights
              </button>
              <button 
                onClick={handleStartBooking} 
                className="btn btn-primary"
              >
                Book This Flight →
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // Render seats selection step
  if (currentStep === 'seats') {
    return (
      <section className="page flight-details booking container">
        <button onClick={handleBackStep} className="back-link">
          ← Back to Flight Details
        </button>

        <SeatMap 
          flight={flight} 
          selectedSeats={selectedSeats} 
          setSelectedSeats={setSelectedSeats}
          onBack={handleBackStep}
          onNext={handleSeatsSelected}
          isLoading={processingBooking}
        />
      </section>
    )
  }

  // Render passenger details step
  if (currentStep === 'passenger') {
    return (
      <section className="page flight-details booking container">
        <button onClick={handleBackStep} className="back-link">
          ← Back to Seat Selection
        </button>

        <PassengerForm 
          flight={flight}
          selectedSeats={selectedSeats}
          onBack={handleBackStep}
          onNext={handlePassengerSubmit}
          isLoading={processingBooking}
        />
      </section>
    )
  }
}
