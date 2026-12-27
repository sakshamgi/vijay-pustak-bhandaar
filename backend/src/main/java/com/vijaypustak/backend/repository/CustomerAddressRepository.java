package com.vijaypustak.backend.repository;

import com.vijaypustak.backend.entity.CustomerAddress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerAddressRepository extends JpaRepository<CustomerAddress, Long> {
    List<CustomerAddress> findByUser_IdOrderByIsDefaultDescUpdatedAtDesc(Long userId);
    Optional<CustomerAddress> findByIdAndUser_Id(Long id, Long userId);
}
