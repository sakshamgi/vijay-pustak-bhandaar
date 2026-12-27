package com.vijaypustak.backend.service;

import com.vijaypustak.backend.dto.ApiDtos.ProductResponse;
import com.vijaypustak.backend.entity.Product;
import com.vijaypustak.backend.entity.User;
import com.vijaypustak.backend.entity.WishlistItem;
import com.vijaypustak.backend.exception.ResourceNotFoundException;
import com.vijaypustak.backend.repository.ProductRepository;
import com.vijaypustak.backend.repository.UserRepository;
import com.vijaypustak.backend.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public WishlistService(
            WishlistItemRepository wishlistRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {
        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> list(Long userId) {
        return wishlistRepository.findByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(w -> ProductResponse.from(w.getProduct()))
                .toList();
    }

    @Transactional
    public List<ProductResponse> add(Long userId, Long productId) {
        if (wishlistRepository.findByUser_IdAndProduct_Id(userId, productId).isEmpty()) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found."));
            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + productId));
            WishlistItem item = new WishlistItem();
            item.setUser(user);
            item.setProduct(product);
            wishlistRepository.save(item);
        }
        return list(userId);
    }

    @Transactional
    public List<ProductResponse> remove(Long userId, Long productId) {
        wishlistRepository.deleteByUser_IdAndProduct_Id(userId, productId);
        return list(userId);
    }
}
