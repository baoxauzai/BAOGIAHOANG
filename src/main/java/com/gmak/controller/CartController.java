package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.CartItem;
import com.gmak.model.Product;
import com.gmak.repository.ProductRepository;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

/**
 * Shopping cart controller mirroring js/cart.js.
 */
public class CartController {
    private final ProductRepository productRepository;
    private final List<CartItem> cart = new ArrayList<>();

    public CartController() {
        this.productRepository = new ProductRepository();
    }

    public CartController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public ActionResult<CartItem> addToCart(String productId, int quantity) {
        Product product = productRepository.findById(productId);
        if (product == null) {
            return ActionResult.fail("Không tìm thấy thông tin sản phẩm!");
        }
        if (quantity <= 0) {
            return ActionResult.fail("Số lượng sản phẩm phải lớn hơn 0!");
        }

        for (CartItem item : cart) {
            if (item.getProductId().equals(productId)) {
                item.setQuantity(item.getQuantity() + quantity);
                return ActionResult.ok("Đã cập nhật số lượng \"" + product.getName() + "\" trong giỏ hàng!", item);
            }
        }

        CartItem created = new CartItem(
            product.getId(), product.getName(), product.getPrice(), product.getImage(), quantity
        );
        cart.add(created);
        return ActionResult.ok("Đã thêm \"" + product.getName() + "\" vào giỏ hàng!", created);
    }

    public ActionResult<Void> removeFromCart(String productId) {
        Iterator<CartItem> it = cart.iterator();
        while (it.hasNext()) {
            CartItem item = it.next();
            if (item.getProductId().equals(productId)) {
                it.remove();
                return ActionResult.ok("Đã xoá \"" + item.getName() + "\" khỏi giỏ hàng!", null);
            }
        }
        return ActionResult.fail("Sản phẩm không có trong giỏ hàng!");
    }

    public ActionResult<CartItem> updateCartQuantity(String productId, int newQty) {
        if (newQty <= 0) {
            ActionResult<Void> removed = removeFromCart(productId);
            return new ActionResult<>(removed.isSuccess(), removed.getMessage(), null);
        }

        for (CartItem item : cart) {
            if (item.getProductId().equals(productId)) {
                item.setQuantity(newQty);
                return ActionResult.ok("Đã cập nhật số lượng thành " + newQty, item);
            }
        }
        return ActionResult.fail("Sản phẩm không có trong giỏ hàng!");
    }

    public int getCartTotalCount() {
        int total = 0;
        for (CartItem item : cart) {
            total += item.getQuantity();
        }
        return total;
    }

    public long getCartTotalPrice() {
        long total = 0L;
        for (CartItem item : cart) {
            total += item.getSubtotal();
        }
        return total;
    }

    public List<CartItem> getCartItems() {
        return Collections.unmodifiableList(cart);
    }

    public ActionResult<Long> checkout() {
        if (cart.isEmpty()) {
            return ActionResult.fail("Giỏ hàng trống! Vui lòng chọn sản phẩm.");
        }
        long total = getCartTotalPrice();
        cart.clear();
        return ActionResult.ok("Đặt hàng thành công! Tổng giá trị: " + ProductController.formatPrice(total), total);
    }
}
