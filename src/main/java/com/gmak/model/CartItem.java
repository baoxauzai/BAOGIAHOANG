package com.gmak.model;

/**
 * Shopping cart item entity mirroring js/cart.js.
 */
public class CartItem {
    private final String productId;
    private final String name;
    private final long price;
    private final String image;
    private int quantity;

    public CartItem(String productId, String name, long price, String image, int quantity) {
        this.productId = productId;
        this.name = name;
        this.price = price;
        this.image = image;
        this.quantity = quantity;
    }

    public String getProductId() { return productId; }
    public String getName() { return name; }
    public long getPrice() { return price; }
    public String getImage() { return image; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }
    public long getSubtotal() { return price * quantity; }
}
