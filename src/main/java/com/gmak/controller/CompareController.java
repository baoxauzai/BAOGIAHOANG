package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.Product;
import com.gmak.repository.ProductRepository;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Product comparison controller (max 3 products) mirroring js/advanced.js.
 */
public class CompareController {
    public static final int MAX_COMPARE_ITEMS = 3;

    private final ProductRepository productRepository;
    private final List<String> compareIds = new ArrayList<>();

    public CompareController() {
        this.productRepository = new ProductRepository();
    }

    public CompareController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public ActionResult<List<String>> toggleCompareProduct(String productId) {
        Product product = productRepository.findById(productId);
        if (product == null) {
            return ActionResult.fail("Sản phẩm không tồn tại trong hệ thống!");
        }

        if (compareIds.contains(productId)) {
            compareIds.remove(productId);
            return ActionResult.ok("Đã xóa sản phẩm khỏi danh sách so sánh.", getCompareIds());
        }

        if (compareIds.size() >= MAX_COMPARE_ITEMS) {
            return ActionResult.fail("Bạn chỉ có thể so sánh tối đa 3 sản phẩm cùng lúc!");
        }

        compareIds.add(productId);
        return ActionResult.ok("Đã thêm sản phẩm vào danh sách so sánh!", getCompareIds());
    }

    public ActionResult<Void> clearCompareList() {
        compareIds.clear();
        return ActionResult.ok("Đã dọn sạch danh sách so sánh.", null);
    }

    public List<String> getCompareIds() {
        return Collections.unmodifiableList(new ArrayList<>(compareIds));
    }

    public List<Product> getCompareProducts() {
        List<Product> result = new ArrayList<>();
        for (String id : compareIds) {
            Product p = productRepository.findById(id);
            if (p != null) {
                result.add(p);
            }
        }
        return result;
    }
}
