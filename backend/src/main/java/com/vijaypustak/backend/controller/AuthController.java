package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.AuthResponse;
import com.vijaypustak.backend.dto.ApiDtos.LoginRequest;
import com.vijaypustak.backend.dto.ApiDtos.RegisterRequest;
import com.vijaypustak.backend.dto.ApiDtos.UserResponse;
import com.vijaypustak.backend.security.UserPrincipal;
import com.vijaypustak.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponse me(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.getProfile(principal.getId());
    }
}
