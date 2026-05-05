package com.skylineairways.booking.service;

import com.skylineairways.booking.client.FlightServiceClient;
import com.skylineairways.booking.client.NotificationServiceClient;
import com.skylineairways.booking.client.PaymentServiceClient;
import com.skylineairways.booking.dto.PaymentResponse;
import com.skylineairways.booking.exception.InvalidPassengerDetailsException;
import com.skylineairways.booking.exception.PaymentFailedException;
import com.skylineairways.booking.model.Booking;
import com.skylineairways.booking.model.PassengerDetail;
import com.skylineairways.booking.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SeatLockService seatLockService;
    private final FlightServiceClient flightServiceClient;
    private final PaymentServiceClient paymentServiceClient;
    private final NotificationServiceClient notificationServiceClient;

    @Transactional
    public Booking createBooking(Long flightId, Long userId, List<String> seatNumbers,
                                String passengerName, String passengerEmail, String passengerPhone,
                                Integer passengerAge, String aadhaarNumber, String mealPreference,
                                Boolean wheelchairAssistance, BigDecimal totalAmount,
                                List<PassengerDetail> additionalPassengers) {

        log.info("Creating booking for user {} on flight {}", userId, flightId);

        // Validate passenger details
        validatePassengerDetails(passengerName, passengerEmail, passengerPhone, passengerAge, aadhaarNumber);
        validateAdditionalPassengers(additionalPassengers);

        // Validate locks
        seatLockService.validateLocks(userId, flightId, seatNumbers);

        Booking booking = new Booking();
        booking.setFlightId(flightId);
        booking.setUserId(userId);
        booking.setSeatNumbers(seatNumbers);
        booking.setPassengerName(passengerName);
        booking.setPassengerEmail(passengerEmail);
        booking.setPassengerPhone(passengerPhone);
        booking.setPassengerAge(passengerAge);
        booking.setAadhaarNumber(aadhaarNumber);
        booking.setMealPreference(mealPreference);
        booking.setWheelchairAssistance(wheelchairAssistance);
        booking.setTotalAmount(totalAmount);
        booking.setAdditionalPassengers(additionalPassengers != null ? additionalPassengers : new ArrayList<>());
        booking.setStatus("PENDING_PAYMENT");
        booking.setCreatedAt(Instant.now());

        Booking savedBooking = bookingRepository.save(booking);

        try {
            // Process payment
            Map<String, Object> paymentRequest = Map.of(
                    "bookingId", savedBooking.getId(),
                    "amount", totalAmount
            );
            PaymentResponse paymentResponse = paymentServiceClient.processPayment(paymentRequest);

            if ("SUCCESS".equals(paymentResponse.getStatus())) {
                flightServiceClient.markSeatsOccupied(flightId, Map.of("seatNumbers", seatNumbers));

                // Update booking status
                savedBooking.setStatus("CONFIRMED");
                bookingRepository.save(savedBooking);

                // Release locks after successful booking
                seatLockService.releaseSeats(userId, flightId, seatNumbers);

                // Send booking confirmation
                String bookingDetails = buildBookingDetails(savedBooking);
                notificationServiceClient.sendBookingConfirmation(passengerEmail, bookingDetails);

                log.info("Booking created and payment processed successfully: {}", savedBooking.getId());
            } else {
                // Payment failed
                savedBooking.setStatus("PAYMENT_FAILED");
                bookingRepository.save(savedBooking);

                // Send payment failed notification
                String paymentDetails = "Booking ID: " + savedBooking.getId() + ", Amount: " + totalAmount;
                notificationServiceClient.sendPaymentFailed(passengerEmail, paymentDetails);

                throw new PaymentFailedException("Payment processing failed");
            }

        } catch (Exception e) {
            // Payment failed
            savedBooking.setStatus("PAYMENT_FAILED");
            bookingRepository.save(savedBooking);

            // Send payment failed notification
            String paymentDetails = "Booking ID: " + savedBooking.getId() + ", Amount: " + totalAmount;
            try {
                notificationServiceClient.sendPaymentFailed(passengerEmail, paymentDetails);
            } catch (Exception notificationException) {
                log.error("Failed to send payment failed notification", notificationException);
            }

            log.error("Payment processing failed for booking {}", savedBooking.getId(), e);
            throw new PaymentFailedException("Payment processing failed: " + e.getMessage());
        }

        return savedBooking;
    }

    private void validatePassengerDetails(String name, String email, String phone, Integer age, String aadhaar) {
        if (name == null || name.trim().isEmpty()) {
            throw new InvalidPassengerDetailsException("Passenger name is required");
        }
        if (email == null || !email.matches("^[\\w-\\.]+@([\\w-]+\\.)+[\\w-]{2,4}$")) {
            throw new InvalidPassengerDetailsException("Valid email is required");
        }
        if (phone == null || !phone.matches("^\\d{10}$")) {
            throw new InvalidPassengerDetailsException("Valid 10-digit phone number is required");
        }
        if (age == null || age < 1 || age > 120) {
            throw new InvalidPassengerDetailsException("Valid age is required");
        }
        if (aadhaar == null || !aadhaar.matches("^\\d{12}$")) {
            throw new InvalidPassengerDetailsException("Valid 12-digit Aadhaar number is required");
        }
    }

    private void validateAdditionalPassengers(List<PassengerDetail> additionalPassengers) {
        if (additionalPassengers == null) {
            return;
        }

        for (PassengerDetail passenger : additionalPassengers) {
            if (passenger == null) {
                throw new InvalidPassengerDetailsException("Additional passenger details are invalid");
            }

            if (passenger.getFullName() == null || passenger.getFullName().trim().isEmpty()) {
                throw new InvalidPassengerDetailsException("Additional passenger name is required");
            }

            Integer age = passenger.getAge();
            if (age == null || age < 1 || age > 120) {
                throw new InvalidPassengerDetailsException("Valid additional passenger age is required");
            }

            String mealPreference = passenger.getMealPreference();
            if (mealPreference == null || mealPreference.trim().isEmpty()) {
                throw new InvalidPassengerDetailsException("Additional passenger meal preference is required");
            }
        }
    }

    @Transactional(readOnly = true)
    public List<Booking> getUserBookings(Long userId) {
        log.debug("Getting bookings for user {}", userId);
        return bookingRepository.findByUserId(userId);
    }

    @Transactional(readOnly = true)
    public Booking getBookingById(Long bookingId) {
        Objects.requireNonNull(bookingId, "bookingId must not be null");
        log.debug("Getting booking by id {}", bookingId);
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new InvalidPassengerDetailsException("Booking not found"));
    }

    private String buildBookingDetails(Booking booking) {
        return String.format(
            "Booking ID: %d\n" +
            "Flight ID: %d\n" +
            "Passenger: %s\n" +
            "Email: %s\n" +
            "Seats: %s\n" +
            "Total Amount: %.2f\n" +
            "Status: %s",
            booking.getId(),
            booking.getFlightId(),
            booking.getPassengerName(),
            booking.getPassengerEmail(),
            String.join(", ", booking.getSeatNumbers()),
            booking.getTotalAmount(),
            booking.getStatus()
        );
    }
}