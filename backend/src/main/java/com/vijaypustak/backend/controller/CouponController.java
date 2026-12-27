package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.CouponValidateRequest;
import com.vijaypustak.backend.dto.ApiDtos.CouponValidateResponse;
import com.vijaypustak.backend.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/coupons")
public class CouponController {

    private final CartService cartService;

    public CouponController(CartService cartService) {
        this.cartService = cartService;
    }

    @PostMapping("/validate")
    public CouponValidateResponse validate(@Valid @RequestBody CouponValidateRequest request) {
        return cartService.validateCoupon(request.code(), request.subtotal());
    }
}
