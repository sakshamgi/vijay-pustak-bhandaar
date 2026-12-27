package com.vijaypustak.backend.repository;

import com.vijaypustak.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByUser_IdOrderByCreatedAtDesc(Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();
    Optional<Order> findByOrderNumberIgnoreCase(String orderNumber);
    Optional<Order> findByIdempotencyKey(String idempotencyKey);
    long countByUser_Id(Long userId);
}
