package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.CartItem;
import org.junit.Before;
import org.junit.Test;
import static org.junit.Assert.*;

/**
 * JUnit test cases mapped to TC-CART-01 .. TC-CART-11.
 */
public class CartControllerTest {
    private CartController cartController;

    @Before
    public void setUp() {
        cartController = new CartController();
    }

    // TC-CART-01: Thêm 1 sản phẩm mới vào giỏ hàng
    @Test
    public void tcCart01_addNewProductToCartSuccess() {
        ActionResult<CartItem> res = cartController.addToCart("gmak-p4", 1);
        assertTrue(res.isSuccess());
        assertEquals(1, cartController.getCartTotalCount());
        assertEquals(750000L, cartController.getCartTotalPrice());
    }

    // TC-CART-02: Thêm trùng sản phẩm đã có trong giỏ hàng phải cộng dồn số lượng
    @Test
    public void tcCart02_addDuplicateProductAccumulatesQuantity() {
        cartController.addToCart("gmak-p4", 1);
        cartController.addToCart("gmak-p4", 2);
        assertEquals(1, cartController.getCartItems().size());
        assertEquals(3, cartController.getCartTotalCount());
        assertEquals(2250000L, cartController.getCartTotalPrice());
    }

    // TC-CART-03: Thêm sản phẩm không tồn tại bị từ chối
    @Test
    public void tcCart03_addUnknownProductFails() {
        ActionResult<CartItem> res = cartController.addToCart("gmak-unknown", 1);
        assertFalse(res.isSuccess());
        assertEquals(0, cartController.getCartTotalCount());
    }

    // TC-CART-04: Thêm sản phẩm với số lượng biên <= 0 (0 và -1) bị từ chối
    @Test
    public void tcCart04_addZeroOrNegativeQuantityFails() {
        ActionResult<CartItem> zero = cartController.addToCart("gmak-p1", 0);
        ActionResult<CartItem> negative = cartController.addToCart("gmak-p1", -1);
        assertFalse(zero.isSuccess());
        assertFalse(negative.isSuccess());
        assertEquals(0, cartController.getCartTotalCount());
    }

    // TC-CART-05: Tăng số lượng sản phẩm trong giỏ hàng
    @Test
    public void tcCart05_increaseCartQuantityUpdatesTotal() {
        cartController.addToCart("gmak-p9", 1); // 690.000đ
        ActionResult<CartItem> res = cartController.updateCartQuantity("gmak-p9", 3);
        assertTrue(res.isSuccess());
        assertEquals(3, cartController.getCartTotalCount());
        assertEquals(2070000L, cartController.getCartTotalPrice());
    }

    // TC-CART-06: Giảm số lượng sản phẩm nhưng vẫn > 0 (về biên dưới hợp lệ = 1)
    @Test
    public void tcCart06_decreaseCartQuantityToOneSuccess() {
        cartController.addToCart("gmak-p9", 3);
        ActionResult<CartItem> res = cartController.updateCartQuantity("gmak-p9", 1);
        assertTrue(res.isSuccess());
        assertEquals(1, cartController.getCartTotalCount());
        assertEquals(690000L, cartController.getCartTotalPrice());
    }

    // TC-CART-07: Cập nhật số lượng về 0 hoặc âm tự động xóa sản phẩm khỏi giỏ
    @Test
    public void tcCart07_updateQuantityZeroRemovesItem() {
        cartController.addToCart("gmak-p9", 2);
        ActionResult<CartItem> res = cartController.updateCartQuantity("gmak-p9", 0);
        assertTrue(res.isSuccess());
        assertTrue(cartController.getCartItems().isEmpty());
        assertEquals(0L, cartController.getCartTotalPrice());
    }

    // TC-CART-08: Xóa trực tiếp một sản phẩm khỏi giỏ hàng
    @Test
    public void tcCart08_removeItemFromCartSuccess() {
        cartController.addToCart("gmak-p1", 1);
        cartController.addToCart("gmak-p4", 1);
        ActionResult<Void> res = cartController.removeFromCart("gmak-p1");
        assertTrue(res.isSuccess());
        assertEquals(1, cartController.getCartItems().size());
        assertEquals(750000L, cartController.getCartTotalPrice());
    }

    // TC-CART-09: Tính tổng số lượng và tổng tiền chính xác khi có nhiều sản phẩm
    @Test
    public void tcCart09_calculateMultiProductTotalCountAndPrice() {
        cartController.addToCart("gmak-p1", 2); // 2 * 2.450.000 = 4.900.000
        cartController.addToCart("gmak-p7", 1); // 1 * 680.000 = 680.000
        assertEquals(3, cartController.getCartTotalCount());
        assertEquals(5580000L, cartController.getCartTotalPrice());
    }

    // TC-CART-10: Thanh toán thành công khi giỏ hàng có sản phẩm và tự động làm trống giỏ
    @Test
    public void tcCart10_checkoutNonEmptyCartSucceedsAndClearsCart() {
        cartController.addToCart("gmak-p3", 1); // 3.490.000
        ActionResult<Long> res = cartController.checkout();
        assertTrue(res.isSuccess());
        assertEquals(Long.valueOf(3490000L), res.getData());
        assertEquals(0, cartController.getCartTotalCount());
        assertEquals(0L, cartController.getCartTotalPrice());
    }

    // TC-CART-11: Thanh toán thất bại khi giỏ hàng đang trống
    @Test
    public void tcCart11_checkoutEmptyCartFails() {
        ActionResult<Long> res = cartController.checkout();
        assertFalse(res.isSuccess());
        assertNull(res.getData());
    }
}
