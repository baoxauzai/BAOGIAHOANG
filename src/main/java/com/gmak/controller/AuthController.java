package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.User;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Authentication controller mirroring js/auth-gateway.js.
 */
public class AuthController {
    private static final Pattern EMAIL_PATTERN =
        Pattern.compile("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");

    private final List<User> usersDb = new ArrayList<>();
    private User currentUser;

    public AuthController() {
        usersDb.add(new User(
            "gamer@gmak.vn", "gamer_pro", "123",
            "Hoàng Gia Bảo (Gamer VIP)", "VIP Member", "👑"
        ));
        usersDb.add(new User(
            "demo@gmak.vn", "demo_user", "123",
            "Thành Viên Trải Nghiệm", "Member", "🎮"
        ));
    }

    public ActionResult<User> login(String emailOrUsername, String password) {
        String id = emailOrUsername == null ? "" : emailOrUsername.trim();
        String pass = password == null ? "" : password.trim();

        if (id.isEmpty() || pass.isEmpty()) {
            return ActionResult.fail("Vui lòng nhập đầy đủ email/tên đăng nhập và mật khẩu.");
        }

        for (User u : usersDb) {
            boolean matchId = u.getEmail().equalsIgnoreCase(id) || u.getUsername().equals(id);
            if (matchId && u.getPassword().equals(pass)) {
                this.currentUser = u;
                return ActionResult.ok("Đăng nhập thành công! Chào mừng " + u.getName(), u);
            }
        }
        return ActionResult.fail("Sai email hoặc mật khẩu!");
    }

    public ActionResult<User> register(String name, String email, String password) {
        String cleanName = name == null ? "" : name.trim();
        String cleanEmail = email == null ? "" : email.trim();
        String cleanPass = password == null ? "" : password.trim();

        if (cleanName.isEmpty() || cleanEmail.isEmpty() || cleanPass.isEmpty()) {
            return ActionResult.fail("Vui lòng nhập đầy đủ họ tên, email và mật khẩu.");
        }
        if (!EMAIL_PATTERN.matcher(cleanEmail).matches()) {
            return ActionResult.fail("Email không đúng định dạng (VD: name@example.com).");
        }
        if (cleanPass.length() < 3) {
            return ActionResult.fail("Mật khẩu phải có tối thiểu 3 ký tự.");
        }
        for (User u : usersDb) {
            if (u.getEmail().equalsIgnoreCase(cleanEmail)) {
                return ActionResult.fail("Email này đã được đăng ký tài khoản!");
            }
        }

        String username = cleanEmail.substring(0, cleanEmail.indexOf('@'));
        User newUser = new User(cleanEmail, username, cleanPass, cleanName, "Thành viên mới", "🎮");
        usersDb.add(newUser);
        this.currentUser = newUser;
        return ActionResult.ok("Đăng ký thành công! Chào mừng " + cleanName, newUser);
    }

    public ActionResult<Void> logout() {
        this.currentUser = null;
        return ActionResult.ok("Đã đăng xuất tài khoản.", null);
    }

    public User getCurrentUser() {
        return currentUser;
    }

    public List<User> getRegisteredUsers() {
        return Collections.unmodifiableList(usersDb);
    }
}
