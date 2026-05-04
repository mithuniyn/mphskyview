package com.skylineairways.flight.model;

import jakarta.persistence.Embeddable;
<<<<<<< HEAD
import jakarta.persistence.Column;
=======
>>>>>>> f2dd7311274886cd05f6fed3bee47ca3669e7299
import lombok.Data;

/**
 * Represents a single seat in a flight.
 * Used within SeatClass configuration.
 */
@Embeddable
@Data
public class Seat {

    private String seatNumber;   // E.g., "12A", "2B"
    private String seatStatus;   // AVAILABLE, OCCUPIED, BLOCKED
<<<<<<< HEAD
    
    @Column(name = "`row`")      // Escape reserved keyword
    private Integer row;         // Row number
    
    @Column(name = "`column`")   // Escape reserved keyword
    private String column;       // Column letter (A, B, C, etc.)
    
=======
    private Integer row;         // Row number
    private String column;       // Column letter (A, B, C, etc.)
>>>>>>> f2dd7311274886cd05f6fed3bee47ca3669e7299
    private String seatType;     // WINDOW, AISLE, MIDDLE

    public Seat() {
    }

    public Seat(String seatNumber, Integer row, String column) {
        this.seatNumber = seatNumber;
        this.row = row;
        this.column = column;
        this.seatStatus = "AVAILABLE";
    }
}