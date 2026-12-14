package com.gmak.repository;

import com.gmak.model.Product;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

/**
 * Product catalog repository containing all 12 GMAK Gaming Gear products from js/data.js.
 */
public class ProductRepository {
    private static final List<Product> PRODUCTS = Collections.unmodifiableList(Arrays.asList(
        new Product(
            "gmak-p1",
            "Bàn phím cơ Wobkey Rainy 75 Pro (Anodized Aluminum CNC)",
            "keyboard", "moi", 2450000L, 2850000L, 14,
            "assets/images/p1-rainy75.jpg",
            "HMX Violet • Nhôm CNC 6063 • 3-Mode",
            "3-Mode (Type-C / Wireless 2.4G / Bluetooth 5.0)",
            "HMX Violet Linear (Factory Lubed)",
            4.9, 68,
            "Siêu phẩm phím cơ nhôm quốc dân Wobkey Rainy 75 Pro với khung nhôm CNC 6063 hoàn thiện Anodized cực mịn."
        ),
        new Product(
            "gmak-p2",
            "Bàn phím cơ Keychron K3 Pro QMK/VIA Low Profile Ultra-Slim",
            "keyboard", "moi", 2190000L, 2490000L, 12,
            "assets/images/p2-keychronk3.jpg",
            "Low Profile 17mm • QMK/VIA • Mac/Win",
            "Bluetooth 5.1 & Type-C có dây",
            "Gateron Low Profile Mechanical Red/Blue",
            4.8, 42,
            "Bàn phím cơ mỏng nhẹ hàng đầu thế giới từ Keychron, tuỳ biến gán phím linh hoạt bằng phần mềm VIA trực quan."
        ),
        new Product(
            "gmak-p3",
            "Chuột Gaming Logitech G Pro X Superlight 2 Lightspeed (60g)",
            "mouse", "moi", 3490000L, 3990000L, 13,
            "assets/images/p3-superlight2.png",
            "HERO 2 32K DPI • Lightforce Switch • 60g",
            "Lightspeed Wireless & Type-C",
            "HERO 2 Flagship / Lightforce Hybrid",
            5.0, 156,
            "Huyền thoại thi đấu Esport thế hệ 2 từ Logitech G với cảm biến HERO 2 và switch lai quang học Lightforce."
        ),
        new Product(
            "gmak-p8",
            "Bàn phím cơ Akko 5075B Plus Tri-Mode Gasket Mount RGB",
            "keyboard", "moi", 1890000L, 2290000L, 17,
            "assets/images/p8-akko5075b.jpg",
            "Akko Cream Yellow Pro • Núm xoay • LED Viền",
            "3-Mode (Type-C / 2.4GHz / Bluetooth 5.0)",
            "Akko V3 Cream Yellow Pro Linear",
            4.8, 57,
            "Mẫu bàn phím best-seller của nhà Akko với cấu trúc Gasket Mount êm ái, núm xoay kim loại và dải LED Neon."
        ),
        new Product(
            "gmak-p4",
            "Bàn phím cơ DareU EK87 Pro Rainbow TKL 87 Phím",
            "keyboard", "hot", 750000L, 950000L, 21,
            "assets/images/p4-dareuek87.png",
            "DareU D-Switch • TKL 87 Phím • Giá quốc dân",
            "Dây cáp bọc dù chống đứt 1.8m",
            "DareU D-Switch độc quyền (Bền 50M lần nhấn)",
            4.8, 188,
            "Mẫu bàn phím cơ quốc dân dành cho học sinh, sinh viên và các phòng máy gaming với switch cơ học bền bỉ."
        ),
        new Product(
            "gmak-p5",
            "Bàn phím cơ FL-Esports CMK75 Tri-Mode TFT Screen Metal Plate",
            "keyboard", "hot", 2150000L, 2650000L, 19,
            "assets/images/p5-flesportscmk75.jpg",
            "Màn hình màu TFT • Switch TTC Iron • Tạ kim loại",
            "3 Chế độ (Type-C, 2.4GHz không dây, BT 5.0)",
            "TTC Iron Linear / Kailh Box Marshmallow",
            4.9, 94,
            "Bàn phím cơ hot nhất phân khúc với màn hình màu TFT tùy chỉnh ảnh động GIF cá tính, núm xoay đa năng."
        ),
        new Product(
            "gmak-p6",
            "Chuột Gaming Razer Viper V3 Pro Ultra-Lightweight 54g",
            "mouse", "hot", 3990000L, 4490000L, 11,
            "assets/images/p6-viperv3pro.png",
            "Focus Pro 35K • True 8000Hz Wireless • 54g",
            "Razer HyperSpeed Wireless & Dongle 8000Hz",
            "Razer Focus Pro 35K Gen-2 Optical",
            5.0, 112,
            "Vũ khí tối thượng của các nhà vô địch Valorant Champions và CS2 Major với polling rate thực 8000Hz."
        ),
        new Product(
            "gmak-p9",
            "Chuột Gaming Attack Shark X3 Tri-Mode Superlight 49g PAW3395",
            "mouse", "hot", 690000L, 990000L, 30,
            "assets/images/p9-attacksharkx3.jpg",
            "PAW3395 26K • 49g Superlight • Tri-Mode",
            "3-Mode (Wireless 2.4G, Bluetooth 5.2, Type-C)",
            "PixArt PAW3395 / Kailh GM8.0",
            4.8, 145,
            "Hiện tượng chuột gaming siêu nhẹ 49g giá rẻ cấu hình khủng sử dụng mắt đọc PixArt PAW3395 26K DPI."
        ),
        new Product(
            "gmak-p7",
            "Bàn phím cơ Royal Kludge RK61 RGB Hot-swap Tri-Mode 60%",
            "keyboard", "khuyenmai", 680000L, 990000L, 31,
            "assets/images/p7-rk61.png",
            "Hot-swap 5-pin • 3-Mode • Layout 60% Mini",
            "3-Mode (Bluetooth 5.0, 2.4G Wireless, Type-C)",
            "RK Custom Red/Brown Linear Tactile",
            4.7, 168,
            "Bàn phím cơ mini 60% nhỏ gọn bán chạy nhất phân khúc phổ thông với mạch xuôi Hot-swap 5-pin."
        ),
        new Product(
            "gmak-p10",
            "Chuột Gaming DareU A950GM Tri-Mode PAW3395 Kèm Dock Sạc RGB",
            "mouse", "khuyenmai", 950000L, 1390000L, 32,
            "assets/images/p10-dareua950gm.png",
            "Dock Sạc Nam Châm • PAW3395 26K • Giảm 32%",
            "3-Mode (2.4G / Bluetooth / Type-C)",
            "PixArt PAW3395 Pro / KBS 2.0 Optical",
            4.9, 220,
            "Chuột không dây DareU A950GM đi kèm trạm sạc Dock nam châm phát sáng RGB cực ngầu và cảm biến PAW3395."
        ),
        new Product(
            "gmak-p11",
            "Chuột Gaming Pulsar X2V2 Wireless Medium / Mini 53g PAW3395",
            "mouse", "khuyenmai", 1990000L, 2490000L, 20,
            "assets/images/p11-pulsarx2v2.png",
            "Pulsar Optical • Khung liền 53g • PAW3395",
            "Wireless 2.4GHz / Type-C",
            "PixArt PAW3395 / Pulsar Optical Switches",
            4.9, 84,
            "Thương hiệu chuột cao cấp từ Hàn Quốc với form cầm đối xứng công thái học hoàn hảo và switch quang học."
        ),
        new Product(
            "gmak-p12",
            "Bàn phím cơ MonsGeek M1W V3 Wireless Full Aluminum CNC Gasket",
            "keyboard", "khuyenmai", 2190000L, 2790000L, 21,
            "assets/images/p12-monsgeekm1w.png",
            "Full Nhôm CNC 1.9kg • Mạch xuôi • Flash Sale",
            "3 Chế độ (Type-C, Wireless 2.4G, Bluetooth 5.0)",
            "Akko V3 Piano Pro / Cream Yellow Pro",
            4.9, 65,
            "Bàn phím cơ khung nhôm nguyên khối nặng 1.9kg của MonsGeek với cấu trúc Gasket mount êm ái."
        )
    ));

    public List<Product> findAll() {
        return PRODUCTS;
    }

    public Product findById(String id) {
        if (id == null) return null;
        for (Product p : PRODUCTS) {
            if (p.getId().equals(id)) {
                return p;
            }
        }
        return null;
    }
}
