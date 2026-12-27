package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.ProductResponse;
import com.vijaypustak.backend.security.UserPrincipal;
import com.vijaypustak.backend.service.WishlistService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    public List<ProductResponse> list(@AuthenticationPrincipal UserPrincipal principal) {
        return wishlistService.list(principal.getId());
    }

    @PostMapping("/{productId}")
    public List<ProductResponse> add(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId) {
        return wishlistService.add(principal.getId(), productId);
    }

    @DeleteMapping("/{productId}")
    public List<ProductResponse> remove(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long productId) {
        return wishlistService.remove(principal.getId(), productId);
    }
}
