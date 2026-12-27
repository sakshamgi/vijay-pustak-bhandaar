package com.vijaypustak.backend;

import com.vijaypustak.backend.entity.Product;
import com.vijaypustak.backend.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class CartAndCouponTests extends BackendIntegrationTestBase {

    @Autowired
    private ProductRepository productRepository;

    @Test
    void syncsUpdatesCartAndCalculatesServerTotals() throws Exception {
        String token = registerCustomerAndGetToken("Cart Tester", "cart-tester@example.com", "Password123!");
        Product p = productRepository.findAll().stream()
                .filter(prod -> prod.getSku().equals("VPB-SCH-101"))
                .findFirst().orElseThrow();

        // Sync 2 units of NCERT Maths (price 145, mrp 165 -> subtotal 290, mrpTotal 330, discount 40)
        mockMvc.perform(put("/api/cart")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "items", List.of(Map.of("productId", p.getId(), "quantity", 2))
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.itemCount").value(2))
                .andExpect(jsonPath("$.summary.subtotal").value(290.0))
                .andExpect(jsonPath("$.summary.mrpTotal").value(330.0))
                .andExpect(jsonPath("$.summary.productDiscount").value(40.0));

        // Update quantity to 3
        mockMvc.perform(patch("/api/cart/items/" + p.getId())
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("quantity", 3))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.itemCount").value(3))
                .andExpect(jsonPath("$.summary.subtotal").value(435.0));

        // Remove item
        mockMvc.perform(delete("/api/cart/items/" + p.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.itemCount").value(0));
    }

    @Test
    void validatesCouponsAndWishlistEndpoints() throws Exception {
        // STUDY10 requires >= 500
        mockMvc.perform(post("/api/coupons/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "code", "STUDY10",
                                "subtotal", new BigDecimal("300")
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(false));

        // STUDY10 valid for 800 -> discount 80
        mockMvc.perform(post("/api/coupons/validate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "code", "study10",
                                "subtotal", new BigDecimal("800")
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.coupon.discountAmount").value(80.0));

        // Wishlist flow
        String token = registerCustomerAndGetToken("Wish User", "wish-user@example.com", "Password123!");
        Product p = productRepository.findAll().get(0);

        mockMvc.perform(post("/api/wishlist/" + p.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value(p.getId()));

        mockMvc.perform(delete("/api/wishlist/" + p.getId())
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }
}
