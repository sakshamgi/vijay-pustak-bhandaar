package com.vijaypustak.backend;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AdminAuthorizationTests extends BackendIntegrationTestBase {

    @Test
    void blocksUnauthenticatedAndCustomerUsersFromAdminEndpoints() throws Exception {
        // Unauthenticated -> 401
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isUnauthorized());

        // Ordinary CUSTOMER -> 403
        String customerToken = registerCustomerAndGetToken("Normal Buyer", "buyer-rbac@example.com", "Password123!");
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/customers")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/admin/products")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void allowsAdminToManageProductsStockOrdersAndCustomers() throws Exception {
        String adminToken = loginAndGetToken("admin-test@example.com", "TestAdminPassword#2026");

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCategories").value(6));

        // Create product
        MvcResult created = mockMvc.perform(post("/api/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "sku", "VPB-ADM-999",
                                "categoryId", "stationery",
                                "title", "Admin Added Fountain Pen",
                                "mrp", 400,
                                "price", 320,
                                "stock", 15,
                                "visualType", "book"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sku").value("VPB-ADM-999"))
                .andReturn();

        JsonNode json = objectMapper.readTree(created.getResponse().getContentAsString());
        long id = json.get("id").asLong();

        // Update stock
        mockMvc.perform(patch("/api/admin/products/" + id + "/stock")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("stock", 42))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(42));

        // Delete product
        mockMvc.perform(delete("/api/admin/products/" + id)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        // List customers
        mockMvc.perform(get("/api/admin/customers")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].email").isString());
    }
}
