package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.ContactMessage;
import com.gmak.model.Showroom;
import org.junit.Before;
import org.junit.Test;
import static org.junit.Assert.*;

/**
 * JUnit test cases mapped to TC-CONT-01 .. TC-CONT-12 (+ boundary checks).
 */
public class ContactControllerTest {
    private ContactController contactController;

    @Before
    public void setUp() {
        contactController = new ContactController();
    }

    // TC-CONT-01: Gửi form liên hệ với đầy đủ dữ liệu hợp lệ
    @Test
    public void tcCont01_submitValidContactFormSuccess() {
        ActionResult<ContactMessage> res = contactController.submitContactForm(
            "Hoàng Gia Bảo", "bao@gmak.vn", "0912345678",
            "tuvan", "Tôi cần tư vấn chọn switch linear cho Rainy 75."
        );
        assertTrue(res.isSuccess());
        assertEquals(1, contactController.getSubmittedMessages().size());
    }

    // TC-CONT-02: Gửi form thất bại khi bỏ trống các trường bắt buộc
    @Test
    public void tcCont02_submitEmptyRequiredFieldsFails() {
        assertFalse(contactController.submitContactForm("", "a@b.com", "0912345678", "tuvan", "Nội dung dài hơn 10 ký tự").isSuccess());
        assertFalse(contactController.submitContactForm("Nguyễn A", "", "0912345678", "tuvan", "Nội dung dài hơn 10 ký tự").isSuccess());
        assertFalse(contactController.submitContactForm("Nguyễn A", "a@b.com", "", "tuvan", "Nội dung dài hơn 10 ký tự").isSuccess());
        assertFalse(contactController.submitContactForm("Nguyễn A", "a@b.com", "0912345678", "tuvan", "").isSuccess());
    }

    // TC-CONT-03: Kiểm tra giá trị biên Họ tên (< 3 ký tự lỗi, đúng 3 ký tự đạt)
    @Test
    public void tcCont03_validateNameMinLengthBoundary() {
        assertFalse(contactController.submitContactForm("An", "an@gmak.vn", "0912345678", "tuvan", "Cần tư vấn bàn phím cơ").isSuccess());
        assertTrue(contactController.submitContactForm("Bảo", "bao@gmak.vn", "0912345678", "tuvan", "Cần tư vấn bàn phím cơ").isSuccess());
    }

    // TC-CONT-04: Kiểm tra định dạng Email không hợp lệ
    @Test
    public void tcCont04_invalidEmailRejected() {
        assertFalse(ContactController.isValidEmail("gamer@"));
        assertFalse(ContactController.isValidEmail("gamer.gmak.vn"));
        assertFalse(contactController.submitContactForm("Nguyễn An", "sai-email", "0912345678", "tuvan", "Cần tư vấn mua chuột gaming").isSuccess());
    }

    // TC-CONT-05: Kiểm tra SĐT Việt Nam hợp lệ với các đầu số 03, 05, 07, 08, 09
    @Test
    public void tcCont05_validVnPhonePrefixesAccepted() {
        assertTrue(ContactController.isValidPhoneVN("0321234567"));
        assertTrue(ContactController.isValidPhoneVN("0561234567"));
        assertTrue(ContactController.isValidPhoneVN("0781234567"));
        assertTrue(ContactController.isValidPhoneVN("0811234567"));
        assertTrue(ContactController.isValidPhoneVN("0912345678"));
    }

    // TC-CONT-06: Kiểm tra SĐT Việt Nam có tiền tố +84 hoặc dấu phân cách (. / - / space)
    @Test
    public void tcCont06_validVnPhoneWithCountryCodeAndSeparators() {
        assertTrue(ContactController.isValidPhoneVN("+84912345678"));
        assertTrue(ContactController.isValidPhoneVN("091.234.5678"));
        assertTrue(ContactController.isValidPhoneVN("091-234-5678"));
    }

    // TC-CONT-07: Kiểm tra SĐT không hợp lệ (sai đầu số 01/02, thiếu hoặc thừa chữ số)
    @Test
    public void tcCont07_invalidVnPhoneRejected() {
        assertFalse(ContactController.isValidPhoneVN("0123456789")); // Đầu 01 không hợp lệ
        assertFalse(ContactController.isValidPhoneVN("0212345678")); // Đầu 02 không hợp lệ
        assertFalse(ContactController.isValidPhoneVN("091234567"));  // 9 số
        assertFalse(ContactController.isValidPhoneVN("09123456789")); // 11 số
    }

    // TC-CONT-08: Kiểm tra giá trị biên Nội dung yêu cầu (< 10 ký tự lỗi, đúng 10 ký tự đạt)
    @Test
    public void tcCont08_validateMessageMinLengthBoundary() {
        assertFalse(contactController.submitContactForm("Hoàng Bảo", "bao@gmak.vn", "0912345678", "tuvan", "123456789").isSuccess());
        assertTrue(contactController.submitContactForm("Hoàng Bảo", "bao@gmak.vn", "0912345678", "tuvan", "1234567890").isSuccess());
    }

    // TC-CONT-09: Tính khoảng cách Haversine giữa showroom Hà Nội và TP.HCM
    @Test
    public void tcCont09_calculateHaversineDistanceBetweenShowrooms() {
        double distKm = ContactController.calculateDistanceKm(21.0285, 105.8542, 10.7769, 106.7009);
        assertTrue(distKm > 1130.0 && distKm < 1150.0);
    }

    // TC-CONT-10: Tìm showroom gần nhất khi người dùng ở khu vực Hà Nội
    @Test
    public void tcCont10_findNearestShowroomFromHanoi() {
        ActionResult<Showroom> res = contactController.findNearestShowroom(21.0300, 105.8500);
        assertTrue(res.isSuccess());
        assertEquals("GMAK Flagship Store Hà Nội", res.getData().getName());
    }

    // TC-CONT-11: Tìm showroom gần nhất khi người dùng ở khu vực TP.HCM
    @Test
    public void tcCont11_findNearestShowroomFromHcmc() {
        ActionResult<Showroom> res = contactController.findNearestShowroom(10.7800, 106.7000);
        assertTrue(res.isSuccess());
        assertEquals("GMAK Esport Hub TP.HCM", res.getData().getName());
    }

    // TC-CONT-12: Tọa độ GPS nằm ngoài giới hạn hợp lệ bị từ chối
    @Test
    public void tcCont12_findNearestShowroomInvalidCoordinatesFails() {
        ActionResult<Showroom> badLat = contactController.findNearestShowroom(95.0, 105.0);
        ActionResult<Showroom> badLng = contactController.findNearestShowroom(21.0, -185.0);
        assertFalse(badLat.isSuccess());
        assertFalse(badLng.isSuccess());
    }

    // TC-CONT-13: Kiểm tra tìm showroom gần nhất từ Đà Nẵng (chọn showroom gần hơn về khoảng cách địa lý)
    @Test
    public void tcCont13_findNearestShowroomFromDaNang() {
        ActionResult<Showroom> res = contactController.findNearestShowroom(16.0544, 108.2022);
        assertTrue(res.isSuccess());
        assertNotNull(res.getData());
    }
}
