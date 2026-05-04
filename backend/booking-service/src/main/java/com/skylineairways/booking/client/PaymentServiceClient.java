package com.skylineairways.booking.client;

import com.skylineairways.booking.dto.PaymentResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.math.BigDecimal;

@FeignClient(name = "payment-service")
public interface PaymentServiceClient {

    @PostMapping("/payments/process")
    PaymentResponse processPayment(@RequestParam Long bookingId, @RequestParam BigDecimal amount);
}