package com.vijaypustak.backend.service;

import com.vijaypustak.backend.config.AppProperties;
import com.vijaypustak.backend.dto.ApiDtos.CreateOrderRequest;
import com.vijaypustak.backend.dto.ApiDtos.OrderItemRequest;
import com.vijaypustak.backend.dto.ApiDtos.OrderResponse;
import com.vijaypustak.backend.dto.ApiDtos.OrderTrackingResponse;
import com.vijaypustak.backend.entity.*;
import com.vijaypustak.backend.exception.BadRequestException;
import com.vijaypustak.backend.exception.InsufficientStockException;
import com.vijaypustak.backend.exception.ResourceNotFoundException;
import com.vijaypustak.backend.repository.CouponRepository;
import com.vijaypustak.backend.repository.OrderRepository;
import com.vijaypustak.backend.repository.ProductRepository;
import com.vijaypustak.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.util.*;

@Service
public class OrderService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String DEFAULT_PICKUP_LOCATION = "Ratanpura, Mau, Uttar Pradesh, India";

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final UserRepository userRepository;
    private final CartService cartService;
    private final AppProperties appProperties;

    public OrderService(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            CouponRepository couponRepository,
            UserRepository userRepository,
            CartService cartService,
            AppProperties appProperties) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.couponRepository = couponRepository;
        this.userRepository = userRepository;
        this.cartService = cartService;
        this.appProperties = appProperties;
    }

    /**
     * Atomically creates an order:
     *  - Enforces idempotency when Idempotency-Key header or clientRequestId is provided.
     *  - Ignores any prices/totals/paymentStatus submitted by clients.
     *  - Acquires pessimistic write locks on Product rows to avoid overselling.
     *  - Always sets paymentStatus = UNPAID (until a real verified gateway webhook confirms payment).
     */
    @Transactional
    public OrderResponse createOrder(CreateOrderRequest req, Long userId, String idempotencyHeader) {
        String idempotencyKey = resolveIdempotencyKey(idempotencyHeader, req.clientRequestId());
        if (idempotencyKey != null) {
            Optional<Order> existing = orderRepository.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) {
                return OrderResponse.from(existing.get());
            }
        }

        Order.Fulfillment fulfillment = Order.Fulfillment.valueOf(req.fulfillment().trim().toLowerCase());
        if (fulfillment == Order.Fulfillment.delivery
                && (req.deliveryAddress() == null || req.deliveryAddress().isBlank())) {
            throw new BadRequestException("Delivery address is required for home delivery orders.");
        }

        // Merge duplicate productIds and sort by ID to avoid lock ordering deadlocks
        Map<Long, Integer> mergedQty = new TreeMap<>();
        for (OrderItemRequest item : req.items()) {
            mergedQty.merge(item.productId(), item.quantity(), Integer::sum);
        }

        BigDecimal mrpTotal = BigDecimal.ZERO;
        BigDecimal subtotal = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        Order order = new Order();
        order.setOrderNumber(generateUniqueOrderNumber());
        order.setCustomerName(req.customerName().trim());
        order.setCustomerContact(req.customerContact() != null && !req.customerContact().isBlank()
                ? req.customerContact().trim() : null);
        order.setFulfillment(fulfillment);
        order.setDeliveryAddress(fulfillment == Order.Fulfillment.delivery
                ? req.deliveryAddress().trim()
                : DEFAULT_PICKUP_LOCATION);
        order.setNotes(req.notes() != null ? req.notes().trim() : null);
        order.setIdempotencyKey(idempotencyKey);
        order.setStatus(OrderStatus.PENDING);
        // Never trust client-reported payment state
        order.setPaymentStatus(PaymentStatus.UNPAID);
        order.setPaymentMethod(fulfillment == Order.Fulfillment.pickup ? "PAY_AT_STORE" : "UNPAID_PENDING");

        if (userId != null) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found."));
            order.setUser(user);
        }

        for (Map.Entry<Long, Integer> entry : mergedQty.entrySet()) {
            Long productId = entry.getKey();
            int qty = entry.getValue();

            Product product = productRepository.findByIdForUpdate(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + productId));

            if (product.getStock() == null || product.getStock() < qty) {
                throw new InsufficientStockException(
                        "Insufficient stock for '" + product.getTitle() + "'. Available: " + product.getStock() + ", requested: " + qty + ".");
            }

            // Deduct stock atomically inside transaction
            product.setStock(product.getStock() - qty);
            productRepository.save(product);

            BigDecimal lineMrp = product.getMrp().multiply(BigDecimal.valueOf(qty));
            BigDecimal lineSubtotal = product.getPrice().multiply(BigDecimal.valueOf(qty));
            mrpTotal = mrpTotal.add(lineMrp);
            subtotal = subtotal.add(lineSubtotal);

            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setProduct(product);
            oi.setSku(product.getSku());
            oi.setTitle(product.getTitle());
            oi.setUnitPrice(product.getPrice().setScale(2, RoundingMode.HALF_UP));
            oi.setUnitMrp(product.getMrp().setScale(2, RoundingMode.HALF_UP));
            oi.setQuantity(qty);
            orderItems.add(oi);
        }

        BigDecimal mrpDiscount = mrpTotal.subtract(subtotal).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        BigDecimal couponDiscount = BigDecimal.ZERO;
        String appliedCouponCode = null;

        if (req.couponCode() != null && !req.couponCode().isBlank()) {
            String code = req.couponCode().trim().toUpperCase();
            Coupon coupon = couponRepository.findByCodeIgnoreCaseAndActiveTrue(code)
                    .orElseThrow(() -> new BadRequestException("Promo code '" + code + "' is invalid or inactive."));
            BigDecimal minOrder = coupon.getMinOrder() == null ? BigDecimal.ZERO : coupon.getMinOrder();
            if (subtotal.compareTo(minOrder) < 0) {
                throw new BadRequestException(
                        "Promo code '" + coupon.getCode() + "' requires a minimum subtotal of ₹"
                                + minOrder.stripTrailingZeros().toPlainString() + ".");
            }
            couponDiscount = cartService.computeCouponDiscount(coupon, subtotal);
            appliedCouponCode = coupon.getCode();
        }

        BigDecimal afterCoupon = subtotal.subtract(couponDiscount).max(BigDecimal.ZERO);
        BigDecimal deliveryFee = BigDecimal.ZERO;
        if (fulfillment == Order.Fulfillment.delivery
                && afterCoupon.compareTo(appProperties.getDelivery().getFreeThreshold()) < 0) {
            deliveryFee = appProperties.getDelivery().getStandardFee().setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal grandTotal = afterCoupon.add(deliveryFee).setScale(2, RoundingMode.HALF_UP);
        BigDecimal totalSavings = mrpDiscount.add(couponDiscount).setScale(2, RoundingMode.HALF_UP);

        order.setCouponCode(appliedCouponCode);
        order.setMrpTotal(mrpTotal.setScale(2, RoundingMode.HALF_UP));
        order.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setMrpDiscountTotal(mrpDiscount);
        order.setCouponDiscountTotal(couponDiscount.setScale(2, RoundingMode.HALF_UP));
        order.setDiscountTotal(totalSavings);
        order.setDeliveryFee(deliveryFee.setScale(2, RoundingMode.HALF_UP));
        order.setGrandTotal(grandTotal);
        order.setItems(orderItems);

        Order saved = orderRepository.save(order);

        if (userId != null) {
            cartService.clearCart(userId);
        }

        return OrderResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersForUser(Long userId) {
        return orderRepository.findByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(OrderResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderTrackingResponse trackOrder(String orderNumber) {
        Order order = orderRepository.findByOrderNumberIgnoreCase(orderNumber.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        int itemCount = order.getItems().stream().mapToInt(OrderItem::getQuantity).sum();
        return new OrderTrackingResponse(
                order.getOrderNumber(),
                order.getStatus().name(),
                order.getPaymentStatus().name(),
                order.getFulfillment().name(),
                itemCount,
                order.getGrandTotal(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    private String resolveIdempotencyKey(String header, String bodyKey) {
        String candidate = header != null && !header.isBlank() ? header.trim()
                : (bodyKey != null && !bodyKey.isBlank() ? bodyKey.trim() : null);
        if (candidate != null && candidate.length() > 120) {
            throw new BadRequestException("Idempotency-Key must be 120 characters or fewer.");
        }
        return candidate;
    }

    private String generateUniqueOrderNumber() {
        for (int attempt = 0; attempt < 10; attempt++) {
            int digits = 100000 + RANDOM.nextInt(900000);
            String candidate = "VPB-" + digits;
            if (orderRepository.findByOrderNumberIgnoreCase(candidate).isEmpty()) {
                return candidate;
            }
        }
        return "VPB-" + System.currentTimeMillis();
    }
}
