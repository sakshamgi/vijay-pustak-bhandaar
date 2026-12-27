package com.vijaypustak.backend;

import com.fasterxml.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class ProductApiTests extends BackendIntegrationTestBase {

    @Test
    void listsAllSeededCategories() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(6))
                .andExpect(jsonPath("$[0].id").value("school-books"));
    }

    @Test
    void searchesFiltersAndSortsProducts() throws Exception {
        // Filter by category
        MvcResult catResult = mockMvc.perform(get("/api/products")
                        .param("category", "competitive-exam-books"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode catItems = objectMapper.readTree(catResult.getResponse().getContentAsString());
        assertThat(catItems.size()).isGreaterThanOrEqualTo(3);
        for (JsonNode item : catItems) {
            assertThat(item.get("categoryId").asText()).isEqualTo("competitive-exam-books");
        }

        // Search query
        mockMvc.perform(get("/api/products").param("q", "Polity"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].sku").value("VPB-EXM-202"));

        // Sort price-asc
        MvcResult sortResult = mockMvc.perform(get("/api/products").param("sort", "price-asc"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode sorted = objectMapper.readTree(sortResult.getResponse().getContentAsString());
        BigDecimal first = sorted.get(0).get("price").decimalValue();
        BigDecimal last = sorted.get(sorted.size() - 1).get("price").decimalValue();
        assertThat(first).isLessThanOrEqualTo(last);

        // Min discount filter
        mockMvc.perform(get("/api/products").param("minDiscount", "25"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").isNumber());
    }

    @Test
    void returnsNotFoundForMissingProduct() throws Exception {
        mockMvc.perform(get("/api/products/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("NOT_FOUND"));
    }
}
