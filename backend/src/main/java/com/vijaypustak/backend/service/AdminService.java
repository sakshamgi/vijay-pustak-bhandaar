package com.vijaypustak.backend.service;

import com.vijaypustak.backend.dto.AdminDtos.AdminCustomerSummary;
import com.vijaypustak.backend.dto.AdminDtos.DashboardStatsResponse;
import com.vijaypustak.backend.dto.ApiDtos.OrderResponse;
import com.vijaypustak.backend.entity.Order;
import com.vijaypustak.backend.entity.OrderStatus;
import com.vijaypustak.backend.entity.Role;
import com.vijaypustak.backend.exception.ResourceNotFoundException;
import com.vijaypustak.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final InquiryRepository inquiryRepository;

    public AdminService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            OrderRepository orderRepository,
            InquiryRepository inquiryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.inquiryRepository = inquiryRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        var allProducts = productRepository.findAll();
        long lowStock = allProducts.stream().filter(p -> p.getStock() != null && p.getStock() <= 5).count();
        long customers = userRepository.findAll().stream().filter(u -> u.getRole() == Role.CUSTOMER).count();
        var allOrders = orderRepository.findAll();
        long pendingOrders = allOrders.stream().filter(o -> o.getStatus() == OrderStatus.PENDING).count();
        long openInquiries = inquiryRepository.findAll().stream().filter(i -> "NEW".equalsIgnoreCase(i.getStatus())).count();

        return new DashboardStatsResponse(
                allProducts.size(),
                lowStock,
                categoryRepository.count(),
                customers,
                allOrders.size(),
                pendingOrders,
                openInquiries
        );
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> listAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional
    public OrderResponse updateOrderStatus(String orderNumber, OrderStatus status) {
        Order order = orderRepository.findByOrderNumberIgnoreCase(orderNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        order.setStatus(status);
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<AdminCustomerSummary> listCustomers() {
        return userRepository.findAll().stream()
                .map(u -> new AdminCustomerSummary(
                        u.getId(),
                        u.getName(),
                        u.getEmail(),
                        u.getRole().name(),
                        orderRepository.countByUser_Id(u.getId()),
                        u.getCreatedAt()
                ))
                .toList();
    }
}
