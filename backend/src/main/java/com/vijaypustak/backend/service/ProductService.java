package com.vijaypustak.backend.service;

import com.vijaypustak.backend.dto.AdminDtos.ProductUpsertRequest;
import com.vijaypustak.backend.dto.ApiDtos.ProductResponse;
import com.vijaypustak.backend.entity.Category;
import com.vijaypustak.backend.entity.Product;
import com.vijaypustak.backend.exception.BadRequestException;
import com.vijaypustak.backend.exception.ConflictException;
import com.vijaypustak.backend.exception.ResourceNotFoundException;
import com.vijaypustak.backend.repository.CategoryRepository;
import com.vijaypustak.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.stream.Stream;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> listProducts(
            String category, String query, String sort, Boolean inStock, Integer minDiscount) {

        Stream<Product> stream = productRepository.findAll().stream();

        if (category != null && !category.isBlank() && !"all".equalsIgnoreCase(category.trim())) {
            String catFilter = category.trim().toLowerCase();
            stream = stream.filter(p -> p.getCategory().getId().equalsIgnoreCase(catFilter)
                    || p.getCategory().getSlug().equalsIgnoreCase(catFilter));
        }

        if (query != null && !query.isBlank()) {
            String q = query.trim().toLowerCase();
            stream = stream.filter(p ->
                    containsIgnoreCase(p.getTitle(), q)
                            || containsIgnoreCase(p.getAuthorOrBrand(), q)
                            || containsIgnoreCase(p.getCategory().getName(), q)
                            || containsIgnoreCase(p.getSku(), q)
                            || (p.getTags() != null && p.getTags().stream().anyMatch(t -> containsIgnoreCase(t, q)))
            );
        }

        if (Boolean.TRUE.equals(inStock)) {
            stream = stream.filter(p -> p.getStock() != null && p.getStock() > 0);
        }

        if (minDiscount != null && minDiscount > 0) {
            stream = stream.filter(p -> computeDiscountPercent(p.getMrp(), p.getPrice()) >= minDiscount);
        }

        Comparator<Product> comparator = switch (sort == null ? "featured" : sort.trim().toLowerCase()) {
            case "price-asc" -> Comparator.comparing(Product::getPrice);
            case "price-desc" -> Comparator.comparing(Product::getPrice).reversed();
            case "discount-desc" -> Comparator.comparingInt(
                    (Product p) -> computeDiscountPercent(p.getMrp(), p.getPrice())).reversed();
            case "rating-desc" -> Comparator.comparing(
                    (Product p) -> p.getRating() == null ? BigDecimal.ZERO : p.getRating()).reversed();
            default -> Comparator.comparing((Product p) -> Boolean.TRUE.equals(p.getFeatured())).reversed()
                    .thenComparing(Product::getId);
        };

        return stream.sorted(comparator).map(ProductResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
        return ProductResponse.from(product);
    }

    @Transactional
    public ProductResponse create(ProductUpsertRequest req) {
        if (productRepository.existsBySkuIgnoreCase(req.sku().trim())) {
            throw new ConflictException("A product with SKU '" + req.sku().trim() + "' already exists.");
        }
        validatePricing(req.mrp(), req.price());
        Category category = categoryRepository.findById(req.categoryId().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.categoryId()));

        Product product = new Product();
        applyFields(product, req, category);
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse update(Long id, ProductUpsertRequest req) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
        if (!product.getSku().equalsIgnoreCase(req.sku().trim())
                && productRepository.existsBySkuIgnoreCase(req.sku().trim())) {
            throw new ConflictException("SKU '" + req.sku().trim() + "' is already used by another product.");
        }
        validatePricing(req.mrp(), req.price());
        Category category = categoryRepository.findById(req.categoryId().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + req.categoryId()));

        applyFields(product, req, category);
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateStock(Long id, int stock) {
        if (stock < 0) {
            throw new BadRequestException("Stock cannot be negative.");
        }
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
        product.setStock(stock);
        return ProductResponse.from(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        if (!productRepository.existsById(id)) {
            throw new ResourceNotFoundException("Product not found with ID: " + id);
        }
        productRepository.deleteById(id);
    }

    public static int computeDiscountPercent(BigDecimal mrp, BigDecimal price) {
        if (mrp == null || price == null || mrp.compareTo(BigDecimal.ZERO) <= 0 || price.compareTo(mrp) >= 0) {
            return 0;
        }
        return mrp.subtract(price)
                .multiply(BigDecimal.valueOf(100))
                .divide(mrp, 0, RoundingMode.HALF_UP)
                .intValue();
    }

    private void validatePricing(BigDecimal mrp, BigDecimal price) {
        if (price.compareTo(mrp) > 0) {
            throw new BadRequestException("Selling price cannot exceed MRP.");
        }
    }

    private void applyFields(Product p, ProductUpsertRequest req, Category category) {
        p.setSku(req.sku().trim().toUpperCase());
        p.setCategory(category);
        p.setTitle(req.title().trim());
        p.setShortTitle(req.shortTitle() != null && !req.shortTitle().isBlank() ? req.shortTitle().trim() : req.title().trim());
        p.setAuthorOrBrand(req.authorOrBrand());
        p.setMrp(req.mrp().setScale(2, RoundingMode.HALF_UP));
        p.setPrice(req.price().setScale(2, RoundingMode.HALF_UP));
        p.setRating(req.rating() != null ? req.rating().setScale(1, RoundingMode.HALF_UP) : BigDecimal.ZERO);
        p.setReviewCount(req.reviewCount() != null ? req.reviewCount() : 0);
        p.setStock(req.stock());
        p.setFeatured(Boolean.TRUE.equals(req.featured()));
        p.setBadge(req.badge());
        p.setVisualType("photo".equalsIgnoreCase(req.visualType()) ? Product.VisualType.photo : Product.VisualType.book);
        p.setImageUrl(req.image());
        p.setCoverTheme(req.coverTheme() != null ? new LinkedHashMap<>(req.coverTheme()) : new LinkedHashMap<>());
        p.setDescription(req.description());
        p.setSpecs(req.specs() != null ? new LinkedHashMap<>(req.specs()) : new LinkedHashMap<>());
        p.setTags(req.tags() != null ? new ArrayList<>(req.tags()) : new ArrayList<>());
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase().contains(lowerQuery);
    }
}
