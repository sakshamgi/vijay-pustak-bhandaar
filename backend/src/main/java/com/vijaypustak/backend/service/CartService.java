package com.vijaypustak.backend.service;

import com.vijaypustak.backend.config.AppProperties;
import com.vijaypustak.backend.dto.ApiDtos.*;
import com.vijaypustak.backend.entity.*;
import com.vijaypustak.backend.exception.InsufficientStockException;
import com.vijaypustak.backend.exception.ResourceNotFoundException;
import com.vijaypustak.backend.repository.CouponRepository;
import com.vijaypustak.backend.repository.ProductRepository;
import com.vijaypustak.backend.repository.ShoppingCartRepository;
import com.vijaypustak.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class CartService {

    private final ShoppingCartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final AppProperties appProperties;

    public CartService(
            ShoppingCartRepository cartRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            CouponRepository couponRepository,
            AppProperties appProperties) {
        this.cartRepository = cartRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.couponRepository = couponRepository;
        this.appProperties = appProperties;
    }

    @Transactional(readOnly = true)
    public CouponValidateResponse validateCoupon(String rawCode, BigDecimal subtotal) {
        String code = rawCode == null ? "" : rawCode.trim().toUpperCase();
        if (code.isEmpty()) {
            return new CouponValidateResponse(false, null, "Please enter a promo code.");
        }

        Optional<Coupon> opt = couponRepository.findByCodeIgnoreCaseAndActiveTrue(code);
        if (opt.isEmpty()) {
            return new CouponValidateResponse(false, null, "Invalid or inactive promo code.");
        }

        Coupon coupon = opt.get();
        BigDecimal safeSubtotal = subtotal == null ? BigDecimal.ZERO : subtotal;
        BigDecimal minOrder = coupon.getMinOrder() == null ? BigDecimal.ZERO : coupon.getMinOrder();

        if (safeSubtotal.compareTo(minOrder) < 0) {
            return new CouponValidateResponse(
                    false,
                    null,
                    coupon.getCode() + " requires a minimum cart subtotal of ₹" + minOrder.stripTrailingZeros().toPlainString() + "."
            );
        }

        BigDecimal discountAmount = computeCouponDiscount(coupon, safeSubtotal);
        CouponSummary summary = new CouponSummary(
                coupon.getCode(),
                coupon.getDescription(),
                coupon.getDiscountType().name(),
                coupon.getDiscountValue(),
                minOrder,
                coupon.getMaxDiscount(),
                discountAmount
        );
        return new CouponValidateResponse(
                true,
                summary,
                "Applied " + coupon.getCode() + " — you save ₹" + discountAmount.stripTrailingZeros().toPlainString() + "!"
        );
    }

    public BigDecimal computeCouponDiscount(Coupon coupon, BigDecimal subtotal) {
        if (coupon == null || subtotal == null || subtotal.compareTo(BigDecimal.ZERO) <= 0) {
            return BigDecimal.ZERO;
        }
        BigDecimal raw;
        if (coupon.getDiscountType() == Coupon.DiscountType.percent) {
            raw = subtotal.multiply(coupon.getDiscountValue())
                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
        } else {
            raw = coupon.getDiscountValue().setScale(2, RoundingMode.HALF_UP);
        }
        if (coupon.getMaxDiscount() != null && raw.compareTo(coupon.getMaxDiscount()) > 0) {
            raw = coupon.getMaxDiscount();
        }
        if (raw.compareTo(subtotal) > 0) {
            raw = subtotal;
        }
        return raw.setScale(2, RoundingMode.HALF_UP);
    }

    @Transactional
    public CartResponse getCart(Long userId) {
        ShoppingCart cart = getOrCreateCart(userId);
        return toCartResponse(cart);
    }

    @Transactional
    public CartResponse syncCart(Long userId, List<CartItemInput> inputs) {
        ShoppingCart cart = getOrCreateCart(userId);
        cart.getItems().clear();

        Map<Long, Integer> merged = new LinkedHashMap<>();
        for (CartItemInput input : inputs) {
            merged.merge(input.productId(), input.quantity(), Integer::sum);
        }

        for (Map.Entry<Long, Integer> entry : merged.entrySet()) {
            Product product = productRepository.findById(entry.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + entry.getKey()));
            int qty = Math.min(entry.getValue(), Math.max(0, product.getStock()));
            if (qty > 0) {
                CartItem item = new CartItem();
                item.setCart(cart);
                item.setProduct(product);
                item.setQuantity(qty);
                cart.getItems().add(item);
            }
        }
        return toCartResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse upsertItem(Long userId, Long productId, int quantity) {
        ShoppingCart cart = getOrCreateCart(userId);
        Optional<CartItem> existingOpt = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(productId))
                .findFirst();

        if (quantity <= 0) {
            existingOpt.ifPresent(cart.getItems()::remove);
            return toCartResponse(cartRepository.save(cart));
        }

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));
        if (product.getStock() < quantity) {
            throw new InsufficientStockException(
                    "Only " + product.getStock() + " unit(s) available for '" + product.getTitle() + "'.");
        }

        if (existingOpt.isPresent()) {
            existingOpt.get().setQuantity(quantity);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setQuantity(quantity);
            cart.getItems().add(item);
        }
        return toCartResponse(cartRepository.save(cart));
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long productId) {
        ShoppingCart cart = getOrCreateCart(userId);
        cart.getItems().removeIf(i -> i.getProduct().getId().equals(productId));
        return toCartResponse(cartRepository.save(cart));
    }

    @Transactional
    public void clearCart(Long userId) {
        cartRepository.findByUser_Id(userId).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }

    private ShoppingCart getOrCreateCart(Long userId) {
        return cartRepository.findByUser_Id(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found."));
            ShoppingCart created = new ShoppingCart();
            created.setUser(user);
            return cartRepository.save(created);
        });
    }

    private CartResponse toCartResponse(ShoppingCart cart) {
        List<CartItemResponse> itemResponses = new ArrayList<>();
        int count = 0;
        BigDecimal mrpTotal = BigDecimal.ZERO;
        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem ci : cart.getItems()) {
            Product p = ci.getProduct();
            int qty = ci.getQuantity();
            BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(qty)).setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineMrp = p.getMrp().multiply(BigDecimal.valueOf(qty)).setScale(2, RoundingMode.HALF_UP);
            count += qty;
            mrpTotal = mrpTotal.add(lineMrp);
            subtotal = subtotal.add(lineTotal);

            itemResponses.add(new CartItemResponse(
                    p.getId(), p.getSku(), p.getTitle(), p.getShortTitle(),
                    p.getAuthorOrBrand(), p.getCategory().getName(),
                    p.getPrice(), p.getMrp(), p.getStock(),
                    p.getVisualType().name(), p.getImageUrl(), p.getCoverTheme(),
                    qty, lineTotal
            ));
        }

        BigDecimal productDiscount = mrpTotal.subtract(subtotal).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        BigDecimal deliveryFee = BigDecimal.ZERO; // Store pickup default; order placement recalculates for delivery
        if (!itemResponses.isEmpty() && subtotal.compareTo(appProperties.getDelivery().getFreeThreshold()) < 0) {
            deliveryFee = BigDecimal.ZERO;
        }

        CartSummaryTotals totals = new CartSummaryTotals(
                count,
                mrpTotal.setScale(2, RoundingMode.HALF_UP),
                subtotal.setScale(2, RoundingMode.HALF_UP),
                productDiscount,
                BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP),
                deliveryFee.setScale(2, RoundingMode.HALF_UP),
                subtotal.add(deliveryFee).setScale(2, RoundingMode.HALF_UP),
                productDiscount
        );

        return new CartResponse(itemResponses, totals);
    }
}
