package com.gmak.model;

/**
 * Product entity mirroring GMAK_PRODUCTS in js/data.js.
 */
public class Product {
    private final String id;
    private final String name;
    private final String category; // "keyboard" or "mouse"
    private final String group;    // "moi", "hot", "khuyenmai"
    private final long price;
    private final long originalPrice;
    private final int discount;
    private final String image;
    private final String shortSpec;
    private final String connectionSpec;
    private final String switchOrSensor;
    private final double rating;
    private final int reviewsCount;
    private final String description;

    public Product(String id, String name, String category, String group,
                   long price, long originalPrice, int discount, String image,
                   String shortSpec, String connectionSpec, String switchOrSensor,
                   double rating, int reviewsCount, String description) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.group = group;
        this.price = price;
        this.originalPrice = originalPrice;
        this.discount = discount;
        this.image = image;
        this.shortSpec = shortSpec;
        this.connectionSpec = connectionSpec;
        this.switchOrSensor = switchOrSensor;
        this.rating = rating;
        this.reviewsCount = reviewsCount;
        this.description = description;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getGroup() { return group; }
    public long getPrice() { return price; }
    public long getOriginalPrice() { return originalPrice; }
    public int getDiscount() { return discount; }
    public String getImage() { return image; }
    public String getShortSpec() { return shortSpec; }
    public String getConnectionSpec() { return connectionSpec; }
    public String getSwitchOrSensor() { return switchOrSensor; }
    public double getRating() { return rating; }
    public int getReviewsCount() { return reviewsCount; }
    public String getDescription() { return description; }
}
