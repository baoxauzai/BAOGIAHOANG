package com.gmak.controller;

import com.gmak.model.ActionResult;
import java.util.List;
import org.junit.Before;
import org.junit.Test;
import static org.junit.Assert.*;

/**
 * JUnit test cases mapped to TC-CMP-01 .. TC-CMP-08.
 */
public class CompareControllerTest {
    private CompareController compareController;

    @Before
    public void setUp() {
        compareController = new CompareController();
    }

    // TC-CMP-01: Thêm 1 sản phẩm hợp lệ vào danh sách so sánh
    @Test
    public void tcCmp01_addFirstProductToCompareSuccess() {
        ActionResult<List<String>> res = compareController.toggleCompareProduct("gmak-p1");
        assertTrue(res.isSuccess());
        assertEquals(1, compareController.getCompareIds().size());
        assertEquals("gmak-p1", compareController.getCompareIds().get(0));
    }

    // TC-CMP-02: Thêm đủ tối đa 3 sản phẩm (giá trị biên trên = 3)
    @Test
    public void tcCmp02_addUpToMaxThreeProductsSuccess() {
        assertTrue(compareController.toggleCompareProduct("gmak-p1").isSuccess());
        assertTrue(compareController.toggleCompareProduct("gmak-p2").isSuccess());
        assertTrue(compareController.toggleCompareProduct("gmak-p4").isSuccess());
        assertEquals(3, compareController.getCompareProducts().size());
    }

    // TC-CMP-03: Thử thêm sản phẩm thứ 4 vượt quá giới hạn tối đa 3 sản phẩm bị chặn
    @Test
    public void tcCmp03_addFourthProductExceedingLimitFails() {
        compareController.toggleCompareProduct("gmak-p1");
        compareController.toggleCompareProduct("gmak-p2");
        compareController.toggleCompareProduct("gmak-p4");

        ActionResult<List<String>> fourth = compareController.toggleCompareProduct("gmak-p5");
        assertFalse(fourth.isSuccess());
        assertEquals(3, compareController.getCompareIds().size());
    }

    // TC-CMP-04: Nhấn lại sản phẩm đã chọn để bỏ khỏi danh sách (toggle remove)
    @Test
    public void tcCmp04_toggleExistingProductRemovesIt() {
        compareController.toggleCompareProduct("gmak-p1");
        compareController.toggleCompareProduct("gmak-p2");

        ActionResult<List<String>> removed = compareController.toggleCompareProduct("gmak-p1");
        assertTrue(removed.isSuccess());
        assertEquals(1, compareController.getCompareIds().size());
        assertFalse(compareController.getCompareIds().contains("gmak-p1"));
    }

    // TC-CMP-05: Danh sách so sánh ban đầu rỗng
    @Test
    public void tcCmp05_initialCompareListIsEmpty() {
        assertTrue(compareController.getCompareIds().isEmpty());
        assertTrue(compareController.getCompareProducts().isEmpty());
    }

    // TC-CMP-06: Đối chiếu danh sách Product trả về đầy đủ thông tin để render bảng so sánh
    @Test
    public void tcCmp06_getCompareProductsReturnsFullDetails() {
        compareController.toggleCompareProduct("gmak-p3");
        compareController.toggleCompareProduct("gmak-p6");
        assertEquals(2, compareController.getCompareProducts().size());
        assertEquals("gmak-p3", compareController.getCompareProducts().get(0).getId());
        assertEquals("gmak-p6", compareController.getCompareProducts().get(1).getId());
    }

    // TC-CMP-07: Xóa sạch toàn bộ danh sách so sánh
    @Test
    public void tcCmp07_clearCompareListEmptiesAllItems() {
        compareController.toggleCompareProduct("gmak-p1");
        compareController.toggleCompareProduct("gmak-p3");
        ActionResult<Void> res = compareController.clearCompareList();
        assertTrue(res.isSuccess());
        assertEquals(0, compareController.getCompareIds().size());
    }

    // TC-CMP-08: Thêm ID sản phẩm không tồn tại vào so sánh bị từ chối
    @Test
    public void tcCmp08_toggleNonExistentProductFails() {
        ActionResult<List<String>> res = compareController.toggleCompareProduct("invalid-id");
        assertFalse(res.isSuccess());
        assertTrue(compareController.getCompareIds().isEmpty());
    }
}
