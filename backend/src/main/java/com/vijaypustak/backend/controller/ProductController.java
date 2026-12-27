package com.vijaypustak.backend.controller;

import com.vijaypustak.backend.dto.ApiDtos.ProductResponse;
import com.vijaypustak.backend.service.ProductService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public List<ProductResponse> listProducts(
            @RequestParam(required = false) String category,
            @RequestParam(name = "q", required = false) String query,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(required = false) Integer minDiscount) {
        return productService.listProducts(category, query, sort, inStock, minDiscount);
    }

    @GetMapping("/{id}")
    public ProductResponse getById(@PathVariable Long id) {
        return productService.getById(id);
    }
}
