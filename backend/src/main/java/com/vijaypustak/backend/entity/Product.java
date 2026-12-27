package com.vijaypustak.backend.entity;

import com.vijaypustak.backend.config.JsonListConverter;
import com.vijaypustak.backend.config.JsonMapConverter;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "products", indexes = {
        @Index(name = "idx_products_category_stock", columnList = "category_id,stock"),
        @Index(name = "idx_products_featured", columnList = "featured")
})
public class Product {

    public enum VisualType {
        photo,
        book
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 64)
    private String sku;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(nullable = false, length = 220)
    private String title;

    @Column(name = "short_title", length = 120)
    private String shortTitle;

    @Column(name = "author_or_brand", length = 160)
    private String authorOrBrand;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal mrp;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(precision = 2, scale = 1)
    private BigDecimal rating = BigDecimal.ZERO;

    @Column(name = "review_count")
    private Integer reviewCount = 0;

    @Column(nullable = false)
    private Integer stock = 0;

    @Column(nullable = false)
    private Boolean featured = false;

    @Column(length = 48)
    private String badge;

    @Enumerated(EnumType.STRING)
    @Column(name = "visual_type", length = 16)
    private VisualType visualType = VisualType.book;

    @Column(name = "image_url", length = 255)
    private String imageUrl;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "cover_theme_json", columnDefinition = "TEXT")
    private Map<String, String> coverTheme = new LinkedHashMap<>();

    @Column(columnDefinition = "TEXT")
    private String description;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "specs_json", columnDefinition = "TEXT")
    private Map<String, String> specs = new LinkedHashMap<>();

    @Convert(converter = JsonListConverter.class)
    @Column(name = "tags_json", columnDefinition = "TEXT")
    private List<String> tags = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getShortTitle() { return shortTitle; }
    public void setShortTitle(String shortTitle) { this.shortTitle = shortTitle; }

    public String getAuthorOrBrand() { return authorOrBrand; }
    public void setAuthorOrBrand(String authorOrBrand) { this.authorOrBrand = authorOrBrand; }

    public BigDecimal getMrp() { return mrp; }
    public void setMrp(BigDecimal mrp) { this.mrp = mrp; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }

    public Integer getReviewCount() { return reviewCount; }
    public void setReviewCount(Integer reviewCount) { this.reviewCount = reviewCount; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public Boolean getFeatured() { return featured; }
    public void setFeatured(Boolean featured) { this.featured = featured; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public VisualType getVisualType() { return visualType; }
    public void setVisualType(VisualType visualType) { this.visualType = visualType; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Map<String, String> getCoverTheme() { return coverTheme; }
    public void setCoverTheme(Map<String, String> coverTheme) { this.coverTheme = coverTheme; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Map<String, String> getSpecs() { return specs; }
    public void setSpecs(Map<String, String> specs) { this.specs = specs; }

    public List<String> getTags() { return tags; }
    public void setTags(List<String> tags) { this.tags = tags; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
