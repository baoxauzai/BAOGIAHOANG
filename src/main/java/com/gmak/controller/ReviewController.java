package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.Review;
import com.gmak.repository.ProductRepository;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Product rating and review controller mirroring js/advanced.js.
 */
public class ReviewController {
    private static final DateTimeFormatter VN_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private final ProductRepository productRepository;
    private final Map<String, List<Review>> reviewStore = new HashMap<>();

    public ReviewController() {
        this.productRepository = new ProductRepository();
    }

    public ReviewController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<Review> getProductReviews(String productId) {
        if (productId == null || productRepository.findById(productId) == null) {
            return Collections.emptyList();
        }
        List<Review> list = reviewStore.get(productId);
        if (list == null) {
            list = createDefaultReviews();
            reviewStore.put(productId, list);
        }
        return Collections.unmodifiableList(list);
    }

    public ActionResult<Review> addReview(String productId, String author, int rating, String comment) {
        if (productRepository.findById(productId) == null) {
            return ActionResult.fail("Không tìm thấy sản phẩm để đánh giá!");
        }
        String cleanAuthor = author == null ? "" : author.trim();
        String cleanComment = comment == null ? "" : comment.trim();
        if (cleanAuthor.isEmpty() || cleanComment.isEmpty()) {
            return ActionResult.fail("Vui lòng nhập họ tên và nhận xét của bạn.");
        }
        if (rating < 1 || rating > 5) {
            return ActionResult.fail("Số sao đánh giá phải nằm trong khoảng từ 1 đến 5.");
        }

        List<Review> list = reviewStore.computeIfAbsent(productId, k -> createDefaultReviews());
        Review review = new Review(cleanAuthor, rating, LocalDate.now().format(VN_DATE), cleanComment);
        list.add(0, review);
        return ActionResult.ok("Cảm ơn bạn đã gửi đánh giá cho sản phẩm GMAK!", review);
    }

    public double getAverageRating(String productId) {
        List<Review> reviews = getProductReviews(productId);
        if (reviews.isEmpty()) {
            return 0.0;
        }
        int sum = 0;
        for (Review r : reviews) {
            sum += r.getRating();
        }
        return Math.round((sum * 10.0) / reviews.size()) / 10.0;
    }

    private List<Review> createDefaultReviews() {
        List<Review> defaults = new ArrayList<>();
        defaults.add(new Review(
            "Nguyễn Tuấn Anh (Pro Gamer)", 5, "15/09/2026",
            "Sản phẩm hoàn thiện quá tốt trong tầm giá, switch gõ cực êm mượt, không hề có độ trễ."
        ));
        defaults.add(new Review(
            "Trần Minh Đức", 5, "18/09/2026",
            "Đóng gói cẩn thận 2 lớp, chuột cầm vừa tay 49g lướt pad sướng vô cùng!"
        ));
        return defaults;
    }
}
