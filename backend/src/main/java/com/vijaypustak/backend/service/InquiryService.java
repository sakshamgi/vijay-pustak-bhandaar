package com.vijaypustak.backend.service;

import com.vijaypustak.backend.dto.ApiDtos.CreateInquiryRequest;
import com.vijaypustak.backend.dto.ApiDtos.InquiryResponse;
import com.vijaypustak.backend.entity.Inquiry;
import com.vijaypustak.backend.repository.InquiryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;

@Service
public class InquiryService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private final InquiryRepository inquiryRepository;

    public InquiryService(InquiryRepository inquiryRepository) {
        this.inquiryRepository = inquiryRepository;
    }

    @Transactional
    public InquiryResponse create(CreateInquiryRequest req) {
        Inquiry inquiry = new Inquiry();
        inquiry.setReferenceCode("INQ-" + (100000 + RANDOM.nextInt(900000)));
        inquiry.setName(req.name().trim());
        inquiry.setContact(req.contact() != null && !req.contact().isBlank() ? req.contact().trim() : null);
        inquiry.setTopic(req.topic().trim());
        inquiry.setMessage(req.message().trim());
        inquiry.setStatus("NEW");
        return InquiryResponse.from(inquiryRepository.save(inquiry));
    }

    @Transactional(readOnly = true)
    public List<InquiryResponse> listAll() {
        return inquiryRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(InquiryResponse::from)
                .toList();
    }
}
