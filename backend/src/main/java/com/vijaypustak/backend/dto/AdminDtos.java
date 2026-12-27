package com.vijaypustak.backend.dto;

import com.vijaypustak.backend.entity.OrderStatus;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class AdminDtos {
    private AdminDtos() {}

    public record CategoryUpsertRequest(
            @NotBlank(message = "Category ID is required.")
            @Pattern(regexp = "^[a-z0-9-]+$", message = "ID must be lowercase letters, digits, or hyphens.")
            @Size(max = 64) String id,
            @NotBlank(message = "Slug is required.") @Size(max = 64) String slug,
            @NotBlank(message = "Category name is required.") @Size(max = 120) String name,
            @Size(max = 180) String subtitle,
            String description,
            @Size(max = 255) String image,
            @Size(max = 16) String accentColor,
            Integer displayOrder
    ) {}

    public record ProductUpsertRequest(
            @NotBlank(message = "SKU is required.") @Size(max = 64) String sku,
            @NotBlank(message = "Category ID is required.") String categoryId,
            @NotBlank(message = "Title is required.") @Size(max = 220) String title,
            @Size(max = 120) String shortTitle,
            @Size(max = 160) String authorOrBrand,
            @NotNull(message = "MRP is required.") @DecimalMin("0.01") BigDecimal mrp,
            @NotNull(message = "Selling price is required.") @DecimalMin("0.01") BigDecimal price,
            @DecimalMin("0.0") @DecimalMax("5.0") BigDecimal rating,
            @Min(0) Integer reviewCount,
            @NotNull(message = "Stock is required.") @Min(0) Integer stock,
            Boolean featured,
            @Size(max = 48) String badge,
            @Pattern(regexp = "photo|book") String visualType,
            @Size(max = 255) String image,
            Map<String, String> coverTheme,
            String description,
            Map<String, String> specs,
            List<String> tags
    ) {}

    public record UpdateStockRequest(
            @NotNull(message = "Stock value is required.") @Min(value = 0, message = "Stock cannot be negative.") Integer stock
    ) {}

    public record UpdateOrderStatusRequest(
            @NotNull(message = "Order status is required.") OrderStatus status
    ) {}

    public record AdminCustomerSummary(
            Long id,
            String name,
            String email,
            String role,
            long orderCount,
            Instant createdAt
    ) {}

    public record DashboardStatsResponse(
            long totalProducts,
            long lowStockProducts,
            long totalCategories,
            long totalCustomers,
            long totalOrders,
            long pendingOrders,
            long openInquiries
    ) {}
}
