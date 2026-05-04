package com.skylineairways.booking.model;

import jakarta.persistence.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bookings")
@Data
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long flightId;

    @Column(nullable = false)
    private Long userId;

    @ElementCollection
    private List<String> seatNumbers;

    @ElementCollection
    @CollectionTable(name = "booking_additional_passengers", joinColumns = @JoinColumn(name = "booking_id"))
    private List<PassengerDetail> additionalPassengers = new ArrayList<>();

    @Column(nullable = false)
    private String passengerName;

    @Column(nullable = false)
    private String passengerEmail;

    @Column(nullable = false)
    private String passengerPhone;

    private Integer passengerAge;

    private String aadhaarNumber;

    private String mealPreference;

    private Boolean wheelchairAssistance;

    @Column(nullable = false)
    private BigDecimal totalAmount;

    @Column(nullable = false)
    private String status; // CONFIRMED, CANCELLED

    @Column(nullable = false)
    private Instant createdAt;
}