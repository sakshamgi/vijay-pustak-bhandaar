package com.vijaypustak.backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.vijaypustak.backend.entity.Product;
import com.vijaypustak.backend.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class OrderAndInventoryTests extends BackendIntegrationTestBase {

    @Autowired
    private ProductRepository productRepository;

    @Test
    void recalculatesPricesIgnoresTamperingDeductsStockAndEnforcesIdempotency() throws Exception {
        String token = registerCustomerAndGetToken("Order User", "order-user@example.com", "Password123!");
        Product polity = productRepository.findAll().stream()
                .filter(p -> p.getSku().equals("VPB-EXM-202")) // price 635, mrp 850
                .findFirst().orElseThrow();
        int initialStock = polity.getStock();

        // Client attempts to tamper with price=1, grandTotal=1, paymentStatus=PAID
        String body = objectMapper.writeValueAsString(Map.of(
                "customerName", "Order User",
                "customerContact", "demo-contact",
                "fulfillment", "delivery",
                "deliveryAddress", "Ratanpura, Mau, UP",
                "couponCode", "STUDY10",
                "items", List.of(Map.of(
                        "productId", polity.getId(),
                        "quantity", 1,
                        "unitPrice", 1,
                        "price", 1
                )),
                "totals", Map.of("grandTotal", 1),
                "paymentStatus", "PAID"
        ));

        String idemKey = "idem-order-test-001";

        MvcResult first = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + token)
                        .header("Idempotency-Key", idemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.paymentStatus").value("UNPAID"))
                .andExpect(jsonPath("$.status").value("PENDING"))
                // Server recalculates: 635 subtotal - 64 (10% rounded) = 571 + 40 delivery = 611
                .andExpect(jsonPath("$.totals.subtotal").value(635.0))
                .andExpect(jsonPath("$.totals.couponDiscount").value(64.0))
                .andExpect(jsonPath("$.totals.deliveryFee").value(40.0))
                .andExpect(jsonPath("$.totals.grandTotal").value(611.0))
                .andReturn();

        JsonNode firstJson = objectMapper.readTree(first.getResponse().getContentAsString());
        String orderNumber = firstJson.get("orderNumber").asText();

        // Duplicate submission with same Idempotency-Key returns same order and does NOT deduct stock twice
        MvcResult duplicate = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + token)
                        .header("Idempotency-Key", idemKey)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();
        assertThat(objectMapper.readTree(duplicate.getResponse().getContentAsString()).get("orderNumber").asText())
                .isEqualTo(orderNumber);

        Product after = productRepository.findById(polity.getId()).orElseThrow();
        assertThat(after.getStock()).isEqualTo(initialStock - 1);

        // Order history & public tracking work
        mockMvc.perform(get("/api/orders/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].orderNumber").value(orderNumber));

        mockMvc.perform(get("/api/orders/track/" + orderNumber))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.paymentStatus").value("UNPAID"));
    }

    @Test
    void rejectsOrdersExceedingStockAndReportsRazorpayDisabled() throws Exception {
        Product p = productRepository.findAll().stream()
                .filter(prod -> prod.getSku().equals("VPB-EXM-202"))
                .findFirst().orElseThrow();

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "customerName", "Bulk Buyer",
                                "fulfillment", "pickup",
                                "items", List.of(Map.of("productId", p.getId(), "quantity", p.getStock() + 50))
                        ))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("INSUFFICIENT_STOCK"));

        // Razorpay clearly reports disabled/unconfigured and refuses fake payment orders
        mockMvc.perform(get("/api/payments/razorpay/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.configured").value(false));

        mockMvc.perform(post("/api/payments/razorpay/order"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.error").value("PAYMENT_GATEWAY_NOT_CONFIGURED"));
    }
}
