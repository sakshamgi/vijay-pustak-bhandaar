package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.PaymentGatewayStatusResponse;
import com.vijaypustak.backend.service.PaymentGatewayService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/payments/razorpay")
public class PaymentController {

    private final PaymentGatewayService paymentGatewayService;

    public PaymentController(PaymentGatewayService paymentGatewayService) {
        this.paymentGatewayService = paymentGatewayService;
    }

    @GetMapping("/status")
    public PaymentGatewayStatusResponse status() {
        return paymentGatewayService.getStatus();
    }

    @PostMapping("/order")
    public void createRazorpayOrder() {
        paymentGatewayService.requireLivePaymentImplementation();
    }
}
