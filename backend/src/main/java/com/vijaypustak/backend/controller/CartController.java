package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.*;
import com.vijaypustak.backend.security.UserPrincipal;
import com.vijaypustak.backend.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartResponse getCart(@AuthenticationPrincipal UserPrincipal principal) {
        return cartService.getCart(principal.getId());
    }

    @PutMapping
    public CartResponse syncCart(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CartSyncRequest request) {
        return cartService.syncCart(principal.getId(), request.items());
    }

    @PostMapping("/items")
    public CartResponse addItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CartItemInput request) {
        return cartService.upsertItem(principal.getId(), request.productId(), request.quantity());
    }

    @PatchMapping("/items/{productId}")
    public CartResponse updateItemQuantity(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId,
            @Valid @RequestBody CartItemQuantityRequest request) {
        return cartService.upsertItem(principal.getId(), productId, request.quantity());
    }

    @DeleteMapping("/items/{productId}")
    public CartResponse removeItem(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId) {
        return cartService.removeItem(principal.getId(), productId);
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(@AuthenticationPrincipal UserPrincipal principal) {
        cartService.clearCart(principal.getId());
        return ResponseEntity.noContent().build();
    }
}
