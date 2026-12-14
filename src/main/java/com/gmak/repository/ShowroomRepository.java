package com.gmak.repository;

import com.gmak.model.Showroom;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/**
 * Showroom repository matching GMAK_SHOWROOMS in js/advanced.js.
 */
public class ShowroomRepository {
    private static final List<Showroom> SHOWROOMS = Collections.unmodifiableList(Arrays.asList(
        new Showroom(
            "GMAK Flagship Store Hà Nội",
            21.0285, 105.8542,
            "Số 68 Đường Cầu Giấy, Q. Cầu Giấy, Hà Nội",
            "1900 6868"
        ),
        new Showroom(
            "GMAK Esport Hub TP.HCM",
            10.7769, 106.7009,
            "Số 135 Nguyễn Thị Minh Khai, P. Bến Thành, Q.1, TP.HCM",
            "1900 8686"
        )
    ));

    public List<Showroom> findAll() {
        return SHOWROOMS;
    }
}
