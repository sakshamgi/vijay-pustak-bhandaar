package com.vijaypustak.backend.dto;

import com.vijaypustak.backend.entity.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class ApiDtos {
    private ApiDtos() {}

    // --- Categories ---
    public record CategoryResponse(
            String id,
            String slug,
            String name,
            String subtitle,
            String description,
            String image,
            String accentColor,
            Integer displayOrder
    ) {
        public static CategoryResponse from(Category c) {
            return new CategoryResponse(
                    c.getId(), c.getSlug(), c.getName(), c.getSubtitle(),
                    c.getDescription(), c.getImageUrl(), c.getAccentColor(), c.getDisplayOrder()
            );
        }
    }

    // --- Products ---
    public record ProductResponse(
            Long id,
            String sku,
            String title,
            String shortTitle,
            String authorOrBrand,
            String categoryId,
            String categoryName,
            BigDecimal mrp,
            BigDecimal price,
            BigDecimal rating,
            Integer reviewCount,
            Integer stock,
            Boolean featured,
            String badge,
            String visualType,
            String image,
            Map<String, String> coverTheme,
            String description,
            Map<String, String> specs,
            List<String> tags
    ) {
        public static ProductResponse from(Product p) {
            return new ProductResponse(
                    p.getId(),
                    p.getSku(),
                    p.getTitle(),
                    p.getShortTitle(),
                    p.getAuthorOrBrand(),
                    p.getCategory().getId(),
                    p.getCategory().getName(),
                    p.getMrp(),
                    p.getPrice(),
                    p.getRating(),
                    p.getReviewCount(),
                    p.getStock(),
                    p.getFeatured(),
                    p.getBadge(),
                    p.getVisualType() != null ? p.getVisualType().name() : "book",
                    p.getImageUrl(),
                    p.getCoverTheme(),
                    p.getDescription(),
                    p.getSpecs(),
                    p.getTags()
            );
        }
    }

    // --- Auth ---
    public record RegisterRequest(
            @NotBlank(message = "Name is required.") @Size(max = 120) String name,
            @NotBlank(message = "Email is required.") @Email(message = "Please enter a valid email address.") @Size(max = 180) String email,
            @NotBlank(message = "Password is required.") @Size(min = 6, max = 100, message = "Password must be at least 6 characters.") String password
    ) {}

    public record LoginRequest(
            @NotBlank(message = "Email is required.") @Email(message = "Please enter a valid email address.") String email,
            @NotBlank(message = "Password is required.") String password
    ) {}

    public record UserResponse(
            Long id,
            String name,
            String email,
            String role,
            Instant createdAt
    ) {
        public static UserResponse from(User u) {
            return new UserResponse(u.getId(), u.getName(), u.getEmail(), u.getRole().name(), u.getCreatedAt());
        }
    }

    public record AuthResponse(
            String token,
            String tokenType,
            UserResponse user
    ) {}

    // --- Coupons ---
    public record CouponValidateRequest(
            @NotBlank(message = "Please enter a promo code.") String code,
            @DecimalMin(value = "0.00", message = "Subtotal cannot be negative.") BigDecimal subtotal
    ) {}

    public record CouponSummary(
            String code,
            String description,
            String type,
            BigDecimal value,
            BigDecimal minOrder,
            BigDecimal maxDiscount,
            BigDecimal discountAmount
    ) {}

    public record CouponValidateResponse(
            boolean valid,
            CouponSummary coupon,
            String message
    ) {}

    // --- Cart ---
    public record CartItemInput(
            @NotNull(message = "Product ID is required.") Long productId,
            @NotNull(message = "Quantity is required.") @Min(value = 1, message = "Quantity must be at least 1.") @Max(value = 999) Integer quantity
    ) {}

    public record CartSyncRequest(
            @Valid @NotNull List<CartItemInput> items
    ) {}

    public record CartItemQuantityRequest(
            @NotNull @Min(0) @Max(999) Integer quantity
    ) {}

    public record CartItemResponse(
            Long id,
            String sku,
            String title,
            String shortTitle,
            String authorOrBrand,
            String categoryName,
            BigDecimal price,
            BigDecimal mrp,
            Integer stock,
            String visualType,
            String image,
            Map<String, String> coverTheme,
            Integer quantity,
            BigDecimal lineTotal
    ) {}

    public record CartSummaryTotals(
            int itemCount,
            BigDecimal mrpTotal,
            BigDecimal subtotal,
            BigDecimal productDiscount,
            BigDecimal couponDiscount,
            BigDecimal deliveryFee,
            BigDecimal grandTotal,
            BigDecimal totalSavings
    ) {}

    public record CartResponse(
            List<CartItemResponse> items,
            CartSummaryTotals summary
    ) {}

    // --- Addresses ---
    public record AddressRequest(
            @Size(max = 60) String label,
            @NotBlank(message = "Recipient name is required.") @Size(max = 140) String recipientName,
            @Size(max = 40) String contactNumber,
            @NotBlank(message = "Address line 1 is required.") @Size(max = 220) String addressLine1,
            @Size(max = 220) String addressLine2,
            @NotBlank(message = "Town or city is required.") @Size(max = 100) String townOrCity,
            @NotBlank(message = "District is required.") @Size(max = 100) String district,
            @NotBlank(message = "State is required.") @Size(max = 100) String state,
            @Size(max = 16) String postalCode,
            Boolean isDefault
    ) {}

    public record AddressResponse(
            Long id,
            String label,
            String recipientName,
            String contactNumber,
            String addressLine1,
            String addressLine2,
            String townOrCity,
            String district,
            String state,
            String postalCode,
            Boolean isDefault,
            Instant updatedAt
    ) {
        public static AddressResponse from(CustomerAddress a) {
            return new AddressResponse(
                    a.getId(), a.getLabel(), a.getRecipientName(), a.getContactNumber(),
                    a.getAddressLine1(), a.getAddressLine2(), a.getTownOrCity(),
                    a.getDistrict(), a.getState(), a.getPostalCode(), a.getIsDefault(), a.getUpdatedAt()
            );
        }
    }

    // --- Orders ---
    public record OrderItemRequest(
            @NotNull(message = "Product ID is required.") Long productId,
            @NotNull(message = "Quantity is required.") @Min(value = 1, message = "Quantity must be at least 1.") @Max(value = 999) Integer quantity
    ) {}

    /**
     * Note: Frontend pricing fields (totals, unitPrice, discounts, paymentStatus) are intentionally NOT trusted or accepted.
     * Backend recalculates all prices strictly from database Product & Coupon records.
     */
    public record CreateOrderRequest(
            @NotBlank(message = "Customer name is required.") @Size(max = 140) String customerName,
            @Size(max = 180) String customerContact,
            @NotBlank(message = "Fulfillment must be 'pickup' or 'delivery'.")
            @Pattern(regexp = "pickup|delivery", message = "Fulfillment must be 'pickup' or 'delivery'.") String fulfillment,
            @Size(max = 1000) String deliveryAddress,
            @Size(max = 1000) String notes,
            @Size(max = 40) String couponCode,
            @Size(max = 120) String clientRequestId,
            @Valid @NotEmpty(message = "Order must contain at least one item.") List<OrderItemRequest> items
    ) {}

    public record OrderItemResponse(
            Long productId,
            String sku,
            String title,
            BigDecimal unitPrice,
            BigDecimal unitMrp,
            Integer quantity,
            BigDecimal lineTotal
    ) {}

    public record OrderTotalsResponse(
            int itemCount,
            BigDecimal mrpTotal,
            BigDecimal subtotal,
            BigDecimal productDiscount,
            BigDecimal couponDiscount,
            BigDecimal deliveryFee,
            BigDecimal grandTotal,
            BigDecimal totalSavings
    ) {}

    public record OrderResponse(
            String id,
            String orderNumber,
            String customerName,
            String customerContact,
            String fulfillment,
            String deliveryAddress,
            String notes,
            String couponCode,
            String status,
            String paymentStatus,
            String paymentMethod,
            String razorpayOrderId,
            List<OrderItemResponse> items,
            OrderTotalsResponse totals,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static OrderResponse from(Order o) {
            List<OrderItemResponse> lineItems = o.getItems().stream()
                    .map(i -> new OrderItemResponse(
                            i.getProduct().getId(),
                            i.getSku(),
                            i.getTitle(),
                            i.getUnitPrice(),
                            i.getUnitMrp(),
                            i.getQuantity(),
                            i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()))
                    ))
                    .toList();
            int count = o.getItems().stream().mapToInt(OrderItem::getQuantity).sum();
            OrderTotalsResponse totals = new OrderTotalsResponse(
                    count,
                    o.getMrpTotal(),
                    o.getSubtotal(),
                    o.getMrpDiscountTotal(),
                    o.getCouponDiscountTotal(),
                    o.getDeliveryFee(),
                    o.getGrandTotal(),
                    o.getDiscountTotal()
            );
            return new OrderResponse(
                    o.getOrderNumber(),
                    o.getOrderNumber(),
                    o.getCustomerName(),
                    o.getCustomerContact(),
                    o.getFulfillment().name(),
                    o.getDeliveryAddress(),
                    o.getNotes(),
                    o.getCouponCode(),
                    o.getStatus().name(),
                    o.getPaymentStatus().name(),
                    o.getPaymentMethod(),
                    o.getRazorpayOrderId(),
                    lineItems,
                    totals,
                    o.getCreatedAt(),
                    o.getUpdatedAt()
            );
        }
    }

    public record OrderTrackingResponse(
            String orderNumber,
            String status,
            String paymentStatus,
            String fulfillment,
            int itemCount,
            BigDecimal grandTotal,
            Instant createdAt,
            Instant updatedAt
    ) {}

    // --- Inquiries ---
    public record CreateInquiryRequest(
            @NotBlank(message = "Your name is required.") @Size(max = 140) String name,
            @Size(max = 180) String contact,
            @NotBlank(message = "Inquiry topic is required.") @Size(max = 120) String topic,
            @NotBlank(message = "Message is required.") @Size(max = 2000) String message
    ) {}

    public record InquiryResponse(
            String id,
            String referenceCode,
            String name,
            String contact,
            String topic,
            String message,
            String status,
            Instant submittedAt
    ) {
        public static InquiryResponse from(Inquiry i) {
            return new InquiryResponse(
                    i.getReferenceCode(), i.getReferenceCode(), i.getName(), i.getContact(),
                    i.getTopic(), i.getMessage(), i.getStatus(), i.getCreatedAt()
            );
        }
    }

    // --- Razorpay readiness status ---
    public record PaymentGatewayStatusResponse(
            String gateway,
            boolean configured,
            String mode,
            String message
    ) {}
}
