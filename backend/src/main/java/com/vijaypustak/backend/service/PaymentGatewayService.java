package com.vijaypustak.backend.service;

import com.vijaypustak.backend.config.AppProperties;
import com.vijaypustak.backend.dto.ApiDtos.PaymentGatewayStatusResponse;
import com.vijaypustak.backend.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Razorpay integration readiness layer.
 * Intentionally does NOT fake payment orders, mock signatures, or mark orders as PAID.
 * Add official Razorpay Java SDK + HMAC-SHA256 webhook signature verification once merchant keys are configured.
 */
@Service
public class PaymentGatewayService {

    private final AppProperties appProperties;

    public PaymentGatewayService(AppProperties appProperties) {
        this.appProperties = appProperties;
    }

    public PaymentGatewayStatusResponse getStatus() {
        boolean configured = appProperties.getRazorpay().isConfigured();
        if (!configured) {
            return new PaymentGatewayStatusResponse(
                    "RAZORPAY",
                    false,
                    "DISABLED",
                    "Razorpay credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable live payment order creation."
            );
        }
        return new PaymentGatewayStatusResponse(
                "RAZORPAY",
                true,
                "READY_FOR_SDK_IMPLEMENTATION",
                "Credentials detected, but live Razorpay SDK order creation and webhook signature verification are not yet enabled in this build."
        );
    }

    public void requireLivePaymentImplementation() {
        if (!appProperties.getRazorpay().isConfigured()) {
            throw new ApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "PAYMENT_GATEWAY_NOT_CONFIGURED",
                    "Razorpay is not configured on this server. Orders remain UNPAID until verified payment integration is enabled."
            );
        }
        throw new ApiException(
                HttpStatus.NOT_IMPLEMENTED,
                "PAYMENT_SDK_NOT_ENABLED",
                "Razorpay SDK order creation and HMAC-SHA256 webhook verification must be wired before accepting online payments."
        );
    }
}
