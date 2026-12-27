package com.vijaypustak.backend.service;

import com.vijaypustak.backend.dto.AdminDtos.CategoryUpsertRequest;
import com.vijaypustak.backend.dto.ApiDtos.CategoryResponse;
import com.vijaypustak.backend.entity.Category;
import com.vijaypustak.backend.exception.ConflictException;
import com.vijaypustak.backend.exception.ResourceNotFoundException;
import com.vijaypustak.backend.repository.CategoryRepository;
import com.vijaypustak.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public CategoryService(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAll() {
        return categoryRepository.findAllByOrderByDisplayOrderAscNameAsc()
                .stream()
                .map(CategoryResponse::from)
                .toList();
    }

    @Transactional
    public CategoryResponse create(CategoryUpsertRequest req) {
        if (categoryRepository.existsById(req.id())) {
            throw new ConflictException("Category with ID '" + req.id() + "' already exists.");
        }
        if (categoryRepository.existsBySlug(req.slug())) {
            throw new ConflictException("Category with slug '" + req.slug() + "' already exists.");
        }
        Category category = new Category();
        applyFields(category, req);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(String id, CategoryUpsertRequest req) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found: " + id));
        if (!category.getSlug().equals(req.slug()) && categoryRepository.existsBySlug(req.slug())) {
            throw new ConflictException("Category slug '" + req.slug() + "' is already in use.");
        }
        applyFields(category, req);
        category.setId(id); // preserve immutable PK
        return CategoryResponse.from(categoryRepository.save(category));
    }

    @Transactional
    public void delete(String id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResourceNotFoundException("Category not found: " + id);
        }
        long count = productRepository.countByCategory_Id(id);
        if (count > 0) {
            throw new ConflictException("Cannot delete category containing " + count + " product(s). Reassign or remove them first.");
        }
        categoryRepository.deleteById(id);
    }

    private void applyFields(Category category, CategoryUpsertRequest req) {
        category.setId(req.id().trim().toLowerCase());
        category.setSlug(req.slug().trim().toLowerCase());
        category.setName(req.name().trim());
        category.setSubtitle(req.subtitle());
        category.setDescription(req.description());
        category.setImageUrl(req.image());
        category.setAccentColor(req.accentColor());
        category.setDisplayOrder(req.displayOrder() != null ? req.displayOrder() : 0);
    }
}
