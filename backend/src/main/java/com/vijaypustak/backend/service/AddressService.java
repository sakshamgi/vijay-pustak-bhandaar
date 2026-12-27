package com.vijaypustak.backend.service;

import com.vijaypustak.backend.dto.ApiDtos.AddressRequest;
import com.vijaypustak.backend.dto.ApiDtos.AddressResponse;
import com.vijaypustak.backend.entity.CustomerAddress;
import com.vijaypustak.backend.entity.User;
import com.vijaypustak.backend.exception.ResourceNotFoundException;
import com.vijaypustak.backend.repository.CustomerAddressRepository;
import com.vijaypustak.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AddressService {

    private final CustomerAddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(CustomerAddressRepository addressRepository, UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> list(Long userId) {
        return addressRepository.findByUser_IdOrderByIsDefaultDescUpdatedAtDesc(userId).stream()
                .map(AddressResponse::from)
                .toList();
    }

    @Transactional
    public AddressResponse create(Long userId, AddressRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (Boolean.TRUE.equals(req.isDefault())) {
            clearDefaults(userId);
        }

        CustomerAddress addr = new CustomerAddress();
        addr.setUser(user);
        apply(addr, req);
        return AddressResponse.from(addressRepository.save(addr));
    }

    @Transactional
    public AddressResponse update(Long userId, Long addressId, AddressRequest req) {
        CustomerAddress addr = addressRepository.findByIdAndUser_Id(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));

        if (Boolean.TRUE.equals(req.isDefault())) {
            clearDefaults(userId);
        }

        apply(addr, req);
        return AddressResponse.from(addressRepository.save(addr));
    }

    @Transactional
    public void delete(Long userId, Long addressId) {
        CustomerAddress addr = addressRepository.findByIdAndUser_Id(addressId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found."));
        addressRepository.delete(addr);
    }

    private void clearDefaults(Long userId) {
        List<CustomerAddress> existing = addressRepository.findByUser_IdOrderByIsDefaultDescUpdatedAtDesc(userId);
        for (CustomerAddress a : existing) {
            if (Boolean.TRUE.equals(a.getIsDefault())) {
                a.setIsDefault(false);
                addressRepository.save(a);
            }
        }
    }

    private void apply(CustomerAddress addr, AddressRequest req) {
        addr.setLabel(req.label() != null && !req.label().isBlank() ? req.label().trim() : "Home");
        addr.setRecipientName(req.recipientName().trim());
        addr.setContactNumber(req.contactNumber());
        addr.setAddressLine1(req.addressLine1().trim());
        addr.setAddressLine2(req.addressLine2());
        addr.setTownOrCity(req.townOrCity().trim());
        addr.setDistrict(req.district().trim());
        addr.setState(req.state().trim());
        addr.setPostalCode(req.postalCode());
        addr.setIsDefault(Boolean.TRUE.equals(req.isDefault()));
    }
}
