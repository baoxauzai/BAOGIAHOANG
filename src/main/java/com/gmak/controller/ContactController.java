package com.gmak.controller;

import com.gmak.model.ActionResult;
import com.gmak.model.ContactMessage;
import com.gmak.model.Showroom;
import com.gmak.repository.ShowroomRepository;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Contact form validation and geolocation showroom finder controller mirroring js/form-validate.js and js/advanced.js.
 */
public class ContactController {
    private static final Pattern EMAIL_PATTERN =
        Pattern.compile("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$");
    private static final Pattern VN_PHONE_PATTERN =
        Pattern.compile("^(0|\\+84)(3[2-9]|5[2689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$");

    private final ShowroomRepository showroomRepository;
    private final List<ContactMessage> submittedMessages = new ArrayList<>();

    public ContactController() {
        this.showroomRepository = new ShowroomRepository();
    }

    public ContactController(ShowroomRepository showroomRepository) {
        this.showroomRepository = showroomRepository;
    }

    public static boolean isValidEmail(String email) {
        if (email == null) return false;
        return EMAIL_PATTERN.matcher(email.trim().toLowerCase(Locale.ROOT)).matches();
    }

    public static boolean isValidPhoneVN(String phone) {
        if (phone == null) return false;
        String cleaned = phone.replaceAll("[\\s.-]", "");
        return VN_PHONE_PATTERN.matcher(cleaned).matches();
    }

    public ActionResult<ContactMessage> submitContactForm(String name, String email, String phone,
                                                          String topic, String message) {
        String cleanName = name == null ? "" : name.trim();
        String cleanEmail = email == null ? "" : email.trim();
        String cleanPhone = phone == null ? "" : phone.trim();
        String cleanTopic = (topic == null || topic.trim().isEmpty()) ? "tuvan" : topic.trim();
        String cleanMessage = message == null ? "" : message.trim();

        if (cleanName.isEmpty()) {
            return ActionResult.fail("Họ và tên không được để trống.");
        }
        if (cleanName.length() < 3) {
            return ActionResult.fail("Vui lòng nhập họ tên tối thiểu 3 ký tự.");
        }
        if (cleanEmail.isEmpty()) {
            return ActionResult.fail("Email không được để trống.");
        }
        if (!isValidEmail(cleanEmail)) {
            return ActionResult.fail("Email không đúng định dạng (VD: gamer@gmak.vn).");
        }
        if (cleanPhone.isEmpty()) {
            return ActionResult.fail("Số điện thoại không được để trống.");
        }
        if (!isValidPhoneVN(cleanPhone)) {
            return ActionResult.fail("Số điện thoại không hợp lệ (10 số, đầu 03, 05, 07, 08, 09).");
        }
        if (cleanMessage.isEmpty()) {
            return ActionResult.fail("Nội dung yêu cầu không được để trống.");
        }
        if (cleanMessage.length() < 10) {
            return ActionResult.fail("Vui lòng nhập nội dung tối thiểu 10 ký tự.");
        }

        ContactMessage msg = new ContactMessage(cleanName, cleanEmail, cleanPhone, cleanTopic, cleanMessage);
        submittedMessages.add(msg);
        return ActionResult.ok("Gửi thông tin thành công! Tư vấn viên GMAK sẽ liên hệ bạn ngay.", msg);
    }

    public List<ContactMessage> getSubmittedMessages() {
        return Collections.unmodifiableList(submittedMessages);
    }

    public static double calculateDistanceKm(double lat1, double lon1, double lat2, double lon2) {
        final double earthRadiusKm = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Math.round(earthRadiusKm * c * 10.0) / 10.0;
    }

    public ActionResult<Showroom> findNearestShowroom(double userLat, double userLng) {
        if (userLat < -90.0 || userLat > 90.0 || userLng < -180.0 || userLng > 180.0) {
            return ActionResult.fail("Tọa độ GPS không hợp lệ.");
        }

        Showroom nearest = null;
        double minDistance = Double.MAX_VALUE;
        for (Showroom store : showroomRepository.findAll()) {
            double dist = calculateDistanceKm(userLat, userLng, store.getLat(), store.getLng());
            if (dist < minDistance) {
                minDistance = dist;
                nearest = store;
            }
        }
        if (nearest == null) {
            return ActionResult.fail("Không có showroom nào khả dụng.");
        }
        return ActionResult.ok("Showroom gần nhất cách " + minDistance + " km", nearest);
    }
}
