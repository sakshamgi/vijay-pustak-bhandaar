package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.CreateInquiryRequest;
import com.vijaypustak.backend.dto.ApiDtos.InquiryResponse;
import com.vijaypustak.backend.service.InquiryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/inquiries")
public class InquiryController {

    private final InquiryService inquiryService;

    public InquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    @PostMapping
    public ResponseEntity<InquiryResponse> submit(@Valid @RequestBody CreateInquiryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inquiryService.create(request));
    }
}
