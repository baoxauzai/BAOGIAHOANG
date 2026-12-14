package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.Product;
import com.gmak.model.Review;
import java.util.List;
import org.junit.Before;
import org.junit.Test;
import static org.junit.Assert.*;

/**
 * JUnit test cases mapped to TC-REV-02 .. TC-REV-10.
 */
public class ReviewControllerTest {
    private ProductController productController;
    private ReviewController reviewController;

    @Before
    public void setUp() {
        productController = new ProductController();
        reviewController = new ReviewController();
    }

    // TC-REV-02: Lấy chi tiết sản phẩm hợp lệ (gmak-p1)
    @Test
    public void tcRev02_getExistingProductDetailSuccess() {
        Product p = productController.getProductById("gmak-p1");
        assertNotNull(p);
        assertEquals(2450000L, p.getPrice());
    }

    // TC-REV-03: Lấy chi tiết sản phẩm với ID không tồn tại trả về null
    @Test
    public void tcRev03_getNonExistentProductReturnsNull() {
        assertNull(productController.getProductById("gmak-999"));
    }

    // TC-REV-04: Hiển thị 2 đánh giá mặc định (5.0 sao) khi sản phẩm chưa có đánh giá mới
    @Test
    public void tcRev04_defaultReviewsCountAndAverageRating() {
        List<Review> reviews = reviewController.getProductReviews("gmak-p1");
        assertEquals(2, reviews.size());
        assertEquals(5.0, reviewController.getAverageRating("gmak-p1"), 0.01);
    }

    // TC-REV-05: Gửi đánh giá mới hợp lệ (4 sao) được thêm lên đầu danh sách và cập nhật điểm TB
    @Test
    public void tcRev05_addValidReviewPrependsAndUpdatesAverage() {
        ActionResult<Review> res = reviewController.addReview(
            "gmak-p1", "Hoàng Long", 4, "Switch mượt, độ hoàn thiện CNC rất chắc chắn."
        );
        assertTrue(res.isSuccess());
        List<Review> reviews = reviewController.getProductReviews("gmak-p1");
        assertEquals(3, reviews.size());
        assertEquals("Hoàng Long", reviews.get(0).getName());
        assertEquals(4.7, reviewController.getAverageRating("gmak-p1"), 0.01);
    }

    // TC-REV-06: Gửi đánh giá ở giá trị biên nhỏ nhất (1 sao) thành công
    @Test
    public void tcRev06_addReviewMinBoundaryOneStarSuccess() {
        ActionResult<Review> res = reviewController.addReview("gmak-p4", "Khách A", 1, "Không hợp tay mình.");
        assertTrue(res.isSuccess());
        assertEquals(1, res.getData().getRating());
    }

    // TC-REV-07: Gửi đánh giá thất bại khi bỏ trống tên người đánh giá
    @Test
    public void tcRev07_addReviewBlankAuthorFails() {
        ActionResult<Review> res = reviewController.addReview("gmak-p1", "   ", 5, "Rất tốt");
        assertFalse(res.isSuccess());
        assertEquals(2, reviewController.getProductReviews("gmak-p1").size());
    }

    // TC-REV-08: Gửi đánh giá thất bại khi bỏ trống nội dung nhận xét
    @Test
    public void tcRev08_addReviewBlankCommentFails() {
        ActionResult<Review> res = reviewController.addReview("gmak-p1", "Faker", 5, "");
        assertFalse(res.isSuccess());
    }

    // TC-REV-09: Gửi đánh giá thất bại khi số sao ngoài biên [1..5] (0 sao hoặc 6 sao)
    @Test
    public void tcRev09_addReviewOutOfRangeRatingFails() {
        ActionResult<Review> zeroStar = reviewController.addReview("gmak-p1", "User", 0, "Test 0 sao");
        ActionResult<Review> sixStar = reviewController.addReview("gmak-p1", "User", 6, "Test 6 sao");
        assertFalse(zeroStar.isSuccess());
        assertFalse(sixStar.isSuccess());
    }

    // TC-REV-10: Đánh giá sản phẩm không tồn tại bị từ chối
    @Test
    public void tcRev10_addReviewUnknownProductFails() {
        ActionResult<Review> res = reviewController.addReview("gmak-unknown", "User", 5, "Tốt");
        assertFalse(res.isSuccess());
    }
}
