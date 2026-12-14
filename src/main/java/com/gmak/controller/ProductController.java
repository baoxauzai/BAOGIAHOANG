package com.gmak.controller;

import com.gmak.model.Product;
import com.gmak.repository.ProductRepository;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/**
 * Product catalog, filtering, sorting, and search controller mirroring js/data.js, js/advanced.js, and js/main.js.
 */
public class ProductController {
    private final ProductRepository repository;

    public ProductController() {
        this.repository = new ProductRepository();
    }

    public ProductController(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    public Product getProductById(String id) {
        return repository.findById(id);
    }

    public List<Product> getProductsByGroup(String group) {
        if (group == null || group.trim().isEmpty() || "all".equalsIgnoreCase(group.trim())) {
            return repository.findAll();
        }
        String g = group.trim().toLowerCase(Locale.ROOT);
        List<Product> result = new ArrayList<>();
        for (Product p : repository.findAll()) {
            if (p.getGroup().equalsIgnoreCase(g)) {
                result.add(p);
            }
        }
        return result;
    }

    public List<Product> getProductsByCategory(String category) {
        if (category == null || category.trim().isEmpty() || "all".equalsIgnoreCase(category.trim())) {
            return repository.findAll();
        }
        String c = category.trim().toLowerCase(Locale.ROOT);
        List<Product> result = new ArrayList<>();
        for (Product p : repository.findAll()) {
            if (p.getCategory().equalsIgnoreCase(c)) {
                result.add(p);
            }
        }
        return result;
    }

    public List<Product> filterAndSortProducts(String category, String connection,
                                               String priceRange, String searchQuery, String sortBy) {
        String cat = category == null ? "all" : category.trim().toLowerCase(Locale.ROOT);
        String conn = connection == null ? "all" : connection.trim().toLowerCase(Locale.ROOT);
        String price = priceRange == null ? "all" : priceRange.trim().toLowerCase(Locale.ROOT);
        String query = searchQuery == null ? "" : removeVietnameseTones(searchQuery.trim());
        String sort = sortBy == null ? "default" : sortBy.trim().toLowerCase(Locale.ROOT);

        List<Product> filtered = new ArrayList<>();
        for (Product p : repository.findAll()) {
            if (!"all".equals(cat) && !p.getCategory().equalsIgnoreCase(cat)) {
                continue;
            }

            if (!"all".equals(conn)) {
                String cSpec = p.getConnectionSpec() == null ? "" : p.getConnectionSpec().toLowerCase(Locale.ROOT);
                boolean isWireless = cSpec.contains("wireless") || cSpec.contains("2.4g")
                    || cSpec.contains("bluetooth") || cSpec.contains("3-mode");
                if ("wireless".equals(conn) && !isWireless) {
                    continue;
                }
                if ("wired".equals(conn) && isWireless && !cSpec.contains("type-c tháo rời")) {
                    if (!cSpec.contains("có dây") && !cSpec.contains("usb dây")) {
                        continue;
                    }
                }
            }

            if ("under-1m".equals(price) && p.getPrice() >= 1_000_000L) {
                continue;
            }
            if ("1m-2m".equals(price) && (p.getPrice() < 1_000_000L || p.getPrice() > 2_000_000L)) {
                continue;
            }
            if ("over-2m".equals(price) && p.getPrice() <= 2_000_000L) {
                continue;
            }

            if (!query.isEmpty()) {
                String nameNorm = removeVietnameseTones(p.getName());
                String specNorm = removeVietnameseTones(p.getShortSpec());
                String switchNorm = removeVietnameseTones(p.getSwitchOrSensor());
                String descNorm = removeVietnameseTones(p.getDescription());
                String catNorm = "keyboard".equals(p.getCategory()) ? "ban phim co keyboard" : "chuot gaming mouse";
                if (!nameNorm.contains(query) && !specNorm.contains(query)
                        && !switchNorm.contains(query) && !descNorm.contains(query)
                        && !catNorm.contains(query)) {
                    continue;
                }
            }

            filtered.add(p);
        }

        if ("price-asc".equals(sort)) {
            filtered.sort(Comparator.comparingLong(Product::getPrice));
        } else if ("price-desc".equals(sort)) {
            filtered.sort(Comparator.comparingLong(Product::getPrice).reversed());
        } else if ("name-az".equals(sort)) {
            filtered.sort(Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER));
        } else if ("rating".equals(sort)) {
            filtered.sort(Comparator.comparingDouble(Product::getRating).reversed());
        }

        return filtered;
    }

    public List<Product> searchSuggestions(String query) {
        if (query == null || query.trim().isEmpty()) {
            return new ArrayList<>();
        }
        List<Product> matches = filterAndSortProducts("all", "all", "all", query, "default");
        return matches.size() > 5 ? matches.subList(0, 5) : matches;
    }

    public static String removeVietnameseTones(String input) {
        if (input == null) return "";
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD);
        return normalized.replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'D')
                .toLowerCase(Locale.ROOT);
    }

    public static String formatPrice(long price) {
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(Locale.GERMANY);
        symbols.setGroupingSeparator('.');
        DecimalFormat df = new DecimalFormat("#,##0", symbols);
        return df.format(price) + " ₫";
    }
}
