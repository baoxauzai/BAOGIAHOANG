package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.User;
import org.junit.Before;
import org.junit.Test;
import static org.junit.Assert.*;

/**
 * JUnit test cases mapped to Test Cases TC-AUTH-01 .. TC-AUTH-12.
 */
public class AuthControllerTest {
    private AuthController authController;

    @Before
    public void setUp() {
        authController = new AuthController();
    }

    // TC-AUTH-01: Đăng nhập thành công bằng email demo
    @Test
    public void tcAuth01_loginWithDemoEmailSuccess() {
        ActionResult<User> res = authController.login("gamer@gmak.vn", "123");
        assertTrue(res.isSuccess());
        assertNotNull(res.getData());
        assertEquals("gamer@gmak.vn", res.getData().getEmail());
        assertNotNull(authController.getCurrentUser());
    }

    // TC-AUTH-02: Đăng nhập thành công bằng username
    @Test
    public void tcAuth02_loginWithUsernameSuccess() {
        ActionResult<User> res = authController.login("gamer_pro", "123");
        assertTrue(res.isSuccess());
        assertEquals("VIP Member", res.getData().getRole());
    }

    // TC-AUTH-03: Đăng nhập email không phân biệt chữ hoa/thường
    @Test
    public void tcAuth03_loginEmailCaseInsensitive() {
        ActionResult<User> res = authController.login("GAMER@GMAK.VN", "123");
        assertTrue(res.isSuccess());
        assertEquals("gamer@gmak.vn", authController.getCurrentUser().getEmail());
    }

    // TC-AUTH-04: Đăng nhập thất bại khi sai mật khẩu
    @Test
    public void tcAuth04_loginWrongPasswordFails() {
        ActionResult<User> res = authController.login("gamer@gmak.vn", "wrongpass");
        assertFalse(res.isSuccess());
        assertNull(authController.getCurrentUser());
    }

    // TC-AUTH-05: Đăng nhập thất bại khi tài khoản không tồn tại
    @Test
    public void tcAuth05_loginNonExistentAccountFails() {
        ActionResult<User> res = authController.login("khongtontai@gmak.vn", "123");
        assertFalse(res.isSuccess());
        assertNull(authController.getCurrentUser());
    }

    // TC-AUTH-06: Đăng nhập thất bại khi bỏ trống email hoặc mật khẩu
    @Test
    public void tcAuth06_loginEmptyFieldsFails() {
        ActionResult<User> emptyEmail = authController.login("   ", "123");
        ActionResult<User> emptyPass = authController.login("gamer@gmak.vn", "");
        assertFalse(emptyEmail.isSuccess());
        assertFalse(emptyPass.isSuccess());
    }

    // TC-AUTH-07: Đăng ký tài khoản mới hợp lệ (mật khẩu đúng biên >= 3 ký tự)
    @Test
    public void tcAuth07_registerValidNewAccountSuccess() {
        ActionResult<User> res = authController.register("Nguyễn Văn An", "an.nv@gmail.com", "123");
        assertTrue(res.isSuccess());
        assertEquals("an.nv@gmail.com", res.getData().getEmail());
        assertEquals("an.nv", res.getData().getUsername());
        assertEquals(3, authController.getRegisteredUsers().size());
        assertNotNull(authController.getCurrentUser());
    }

    // TC-AUTH-08: Đăng ký thất bại khi trùng email đã tồn tại
    @Test
    public void tcAuth08_registerDuplicateEmailFails() {
        ActionResult<User> res = authController.register("Tester", "GAMER@gmak.vn", "123456");
        assertFalse(res.isSuccess());
        assertEquals(2, authController.getRegisteredUsers().size());
    }

    // TC-AUTH-09: Đăng ký thất bại ở giá trị biên mật khẩu < 3 ký tự (2 ký tự)
    @Test
    public void tcAuth09_registerPasswordBelowMinBoundaryFails() {
        ActionResult<User> res = authController.register("Minh", "minh@gmail.com", "12");
        assertFalse(res.isSuccess());
        assertNull(authController.getCurrentUser());
    }

    // TC-AUTH-10: Đăng ký thất bại khi email sai định dạng
    @Test
    public void tcAuth10_registerInvalidEmailFormatFails() {
        ActionResult<User> res = authController.register("Minh", "minh-invalid-email", "12345");
        assertFalse(res.isSuccess());
    }

    // TC-AUTH-11: Đăng ký thất bại khi bỏ trống họ tên hoặc email
    @Test
    public void tcAuth11_registerBlankNameOrEmailFails() {
        ActionResult<User> res = authController.register("", "newuser@gmail.com", "12345");
        assertFalse(res.isSuccess());
    }

    // TC-AUTH-12: Đăng xuất đưa phiên về Khách vãng lai (null)
    @Test
    public void tcAuth12_logoutClearsCurrentUser() {
        authController.login("demo@gmak.vn", "123");
        assertNotNull(authController.getCurrentUser());
        ActionResult<Void> res = authController.logout();
        assertTrue(res.isSuccess());
        assertNull(authController.getCurrentUser());
    }
}
