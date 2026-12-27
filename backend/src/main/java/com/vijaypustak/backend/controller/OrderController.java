package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.CreateOrderRequest;
import com.vijaypustak.backend.dto.ApiDtos.OrderResponse;
import com.vijaypustak.backend.dto.ApiDtos.OrderTrackingResponse;
import com.vijaypustak.backend.security.UserPrincipal;
import com.vijaypustak.backend.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(
            @Valid @RequestBody CreateOrderRequest request,
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestHeader(value = "Idempotency-Key", required = false) String idempotencyKey) {
        Long userId = principal != null ? principal.getId() : null;
        OrderResponse created = orderService.createOrder(request, userId, idempotencyKey);
        return ResponseEntity.status(HttpStatus.CREATED)
                .header("X-Order-Number", created.orderNumber())
                .body(created);
    }

    @GetMapping("/me")
    public List<OrderResponse> getMyOrders(@AuthenticationPrincipal UserPrincipal principal) {
        return orderService.getOrdersForUser(principal.getId());
    }

    @GetMapping("/track/{orderNumber}")
    public OrderTrackingResponse trackOrder(@PathVariable String orderNumber) {
        return orderService.trackOrder(orderNumber);
    }
}
