package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.AdminDtos.*;
import com.vijaypustak.backend.dto.ApiDtos.CategoryResponse;
import com.vijaypustak.backend.dto.ApiDtos.InquiryResponse;
import com.vijaypustak.backend.dto.ApiDtos.OrderResponse;
import com.vijaypustak.backend.dto.ApiDtos.ProductResponse;
import com.vijaypustak.backend.service.AdminService;
import com.vijaypustak.backend.service.CategoryService;
import com.vijaypustak.backend.service.InquiryService;
import com.vijaypustak.backend.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final ProductService productService;
    private final CategoryService categoryService;
    private final InquiryService inquiryService;

    public AdminController(
            AdminService adminService,
            ProductService productService,
            CategoryService categoryService,
            InquiryService inquiryService) {
        this.adminService = adminService;
        this.productService = productService;
        this.categoryService = categoryService;
        this.inquiryService = inquiryService;
    }

    // --- Dashboard ---
    @GetMapping("/dashboard")
    public DashboardStatsResponse dashboard() {
        return adminService.getDashboardStats();
    }

    // --- Products CRUD & Stock ---
    @PostMapping("/products")
    public ResponseEntity<ProductResponse> createProduct(@Valid @RequestBody ProductUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.create(request));
    }

    @PutMapping("/products/{id}")
    public ProductResponse updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody ProductUpsertRequest request) {
        return productService.update(id, request);
    }

    @PatchMapping("/products/{id}/stock")
    public ProductResponse updateProductStock(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStockRequest request) {
        return productService.updateStock(id, request.stock());
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // --- Categories CRUD ---
    @PostMapping("/categories")
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryUpsertRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.create(request));
    }

    @PutMapping("/categories/{id}")
    public CategoryResponse updateCategory(
            @PathVariable String id,
            @Valid @RequestBody CategoryUpsertRequest request) {
        return categoryService.update(id, request);
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable String id) {
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // --- Orders ---
    @GetMapping("/orders")
    public List<OrderResponse> listOrders() {
        return adminService.listAllOrders();
    }

    @PatchMapping("/orders/{orderNumber}/status")
    public OrderResponse updateOrderStatus(
            @PathVariable String orderNumber,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        return adminService.updateOrderStatus(orderNumber, request.status());
    }

    // --- Customers & Inquiries ---
    @GetMapping("/customers")
    public List<AdminCustomerSummary> listCustomers() {
        return adminService.listCustomers();
    }

    @GetMapping("/inquiries")
    public List<InquiryResponse> listInquiries() {
        return inquiryService.listAll();
    }
}
