package com.gmak.controller;

import com.gmak.model.Product;
import java.util.List;
import org.junit.Before;
import org.junit.Test;
import static org.junit.Assert.*;

/**
 * JUnit test cases mapped to TC-HOME-03 and TC-PROD-01 .. TC-PROD-14.
 */
public class ProductControllerTest {
    private ProductController productController;

    @Before
    public void setUp() {
        productController = new ProductController();
    }

    // TC-HOME-03: Kiểm tra dữ liệu trang chủ có đủ 3 nhóm sản phẩm (moi=4, hot=4, khuyenmai=4)
    @Test
    public void tcHome03_homeProductGroupsContainFourEach() {
        assertEquals(4, productController.getProductsByGroup("moi").size());
        assertEquals(4, productController.getProductsByGroup("hot").size());
        assertEquals(4, productController.getProductsByGroup("khuyenmai").size());
    }

    // TC-PROD-01: Hiển thị toàn bộ 12 sản phẩm mặc định
    @Test
    public void tcProd01_getAllProductsReturnsTwelveItems() {
        List<Product> all = productController.getAllProducts();
        assertEquals(12, all.size());
    }

    // TC-PROD-02: Lọc theo danh mục Bàn phím cơ (keyboard) trả về 7 sản phẩm
    @Test
    public void tcProd02_filterByCategoryKeyboardReturnsSeven() {
        List<Product> keyboards = productController.filterAndSortProducts("keyboard", "all", "all", "", "default");
        assertEquals(7, keyboards.size());
        for (Product p : keyboards) {
            assertEquals("keyboard", p.getCategory());
        }
    }

    // TC-PROD-03: Lọc theo danh mục Chuột gaming (mouse) trả về 5 sản phẩm
    @Test
    public void tcProd03_filterByCategoryMouseReturnsFive() {
        List<Product> mice = productController.filterAndSortProducts("mouse", "all", "all", "", "default");
        assertEquals(5, mice.size());
        for (Product p : mice) {
            assertEquals("mouse", p.getCategory());
        }
    }

    // TC-PROD-04: Lọc theo kiểu kết nối Không dây (wireless) trả về 11 sản phẩm
    @Test
    public void tcProd04_filterByConnectionWirelessReturnsEleven() {
        List<Product> wireless = productController.filterAndSortProducts("all", "wireless", "all", "", "default");
        assertEquals(11, wireless.size());
    }

    // TC-PROD-05: Lọc theo kiểu kết nối Có dây (wired) trả về 2 sản phẩm (DareU EK87 & Keychron K3 Pro)
    @Test
    public void tcProd05_filterByConnectionWiredReturnsTwo() {
        List<Product> wired = productController.filterAndSortProducts("all", "wired", "all", "", "default");
        assertEquals(2, wired.size());
    }

    // TC-PROD-06: Lọc theo khoảng giá dưới 1.000.000 đ (under-1m) trả về 4 sản phẩm
    @Test
    public void tcProd06_filterPriceUnder1MReturnsFour() {
        List<Product> list = productController.filterAndSortProducts("all", "all", "under-1m", "", "default");
        assertEquals(4, list.size());
        for (Product p : list) {
            assertTrue(p.getPrice() < 1_000_000L);
        }
    }

    // TC-PROD-07: Lọc theo khoảng giá 1.000.000 - 2.000.000 đ (1m-2m) trả về 2 sản phẩm
    @Test
    public void tcProd07_filterPriceBetween1MAnd2MReturnsTwo() {
        List<Product> list = productController.filterAndSortProducts("all", "all", "1m-2m", "", "default");
        assertEquals(2, list.size());
        for (Product p : list) {
            assertTrue(p.getPrice() >= 1_000_000L && p.getPrice() <= 2_000_000L);
        }
    }

    // TC-PROD-08: Lọc theo khoảng giá trên 2.000.000 đ (over-2m) trả về 6 sản phẩm
    @Test
    public void tcProd08_filterPriceOver2MReturnsSix() {
        List<Product> list = productController.filterAndSortProducts("all", "all", "over-2m", "", "default");
        assertEquals(6, list.size());
        for (Product p : list) {
            assertTrue(p.getPrice() > 2_000_000L);
        }
    }

    // TC-PROD-09: Tìm kiếm tiếng Việt không dấu ("ban phim co") vẫn khớp đúng 7 bàn phím cơ
    @Test
    public void tcProd09_searchVietnameseWithoutTonesMatchesKeyboards() {
        List<Product> list = productController.filterAndSortProducts("all", "all", "all", "ban phim co", "default");
        assertEquals(7, list.size());
    }

    // TC-PROD-10: Tìm kiếm theo thông số kỹ thuật ("PAW3395") trả về 3 mẫu chuột
    @Test
    public void tcProd10_searchBySensorSpecMatchesThreeMice() {
        List<Product> list = productController.filterAndSortProducts("all", "all", "all", "PAW3395", "default");
        assertEquals(3, list.size());
    }

    // TC-PROD-11: Tìm kiếm từ khóa không tồn tại trả về danh sách rỗng
    @Test
    public void tcProd11_searchNonExistentKeywordReturnsEmpty() {
        List<Product> list = productController.filterAndSortProducts("all", "all", "all", "Tai nghe XYZ 999", "default");
        assertTrue(list.isEmpty());
    }

    // TC-PROD-12: Gợi ý tìm kiếm trên Header trả về tối đa 5 sản phẩm
    @Test
    public void tcProd12_searchSuggestionsLimitedToMaxFive() {
        List<Product> suggestions = productController.searchSuggestions("ban phim");
        assertEquals(5, suggestions.size());
    }

    // TC-PROD-13: Sắp xếp giá tăng dần (price-asc) và giảm dần (price-desc)
    @Test
    public void tcProd13_sortByPriceAscendingAndDescending() {
        List<Product> asc = productController.filterAndSortProducts("all", "all", "all", "", "price-asc");
        assertEquals("gmak-p7", asc.get(0).getId()); // 680.000đ
        assertEquals("gmak-p6", asc.get(asc.size() - 1).getId()); // 3.990.000đ

        List<Product> desc = productController.filterAndSortProducts("all", "all", "all", "", "price-desc");
        assertEquals("gmak-p6", desc.get(0).getId());
        assertEquals("gmak-p7", desc.get(desc.size() - 1).getId());
    }

    // TC-PROD-14: Lọc kết hợp đa tiêu chí (Chuột + Không dây + Dưới 1tr + Sắp xếp giá tăng dần) & định dạng giá
    @Test
    public void tcProd14_combinedFilterAndPriceFormatting() {
        List<Product> list = productController.filterAndSortProducts("mouse", "wireless", "under-1m", "", "price-asc");
        assertEquals(2, list.size());
        assertEquals("gmak-p9", list.get(0).getId());
        assertEquals("gmak-p10", list.get(1).getId());
        assertEquals("2.450.000 ₫", ProductController.formatPrice(2450000L));
    }
}
