/**
 * GMAK GAMING GEAR - PRODUCT DATA REPOSITORY
 * Chứa mảng dữ liệu sản phẩm chuẩn thật 100% (Array of Objects)
 * Đạt chuẩn Y1.2:
 * - 3 nhóm: Sản phẩm mới (moi), Sản phẩm hot (hot), Sản phẩm khuyến mãi (khuyenmai)
 * - Tối thiểu: Tên, Giá, Hình ảnh, Nút xem chi tiết / Thêm giỏ
 * - Mở rộng: Thông số switch, DPI, sensor, kết nối wired/wireless, đánh giá rating
 */

const GMAK_PRODUCTS = [
  // =================== NHÓM 1: SẢN PHẨM MỚI (moi) ===================
  {
    id: 'gmak-p1',
    name: 'Bàn phím cơ Wobkey Rainy 75 Pro (Anodized Aluminum CNC)',
    category: 'keyboard',
    group: 'moi',
    price: 2450000,
    originalPrice: 2850000,
    discount: 14,
    image: 'assets/images/p1-rainy75.jpg',
    specs: {
      switch: 'HMX Violet Linear (Factory Lubed)',
      layout: '75% (81 phím + Khung nhôm CNC 6063)',
      connection: '3-Mode (Type-C / Wireless 2.4G / Bluetooth 5.0)',
      led: 'RGB 16.8 triệu màu mạch xuôi South-Facing',
      battery: '7000 mAh (Dùng liên tục đến 2 tháng)',
      keycap: 'PBT Doubleshot Cherry Profile'
    },
    shortSpec: 'HMX Violet • Nhôm CNC 6063 • 3-Mode',
    rating: 4.9,
    reviewsCount: 68,
    description: 'Siêu phẩm phím cơ nhôm quốc dân Wobkey Rainy 75 Pro với khung nhôm CNC 6063 hoàn thiện Anodized cực mịn. Cấu trúc Gasket mount 5 lớp tiêu âm Poron/IXPE/PET cho âm gõ clacky giòn tan, switch HMX Violet cao cấp được lube sẵn từ nhà máy.'
  },
  {
    id: 'gmak-p2',
    name: 'Bàn phím cơ Keychron K3 Pro QMK/VIA Low Profile Ultra-Slim',
    category: 'keyboard',
    group: 'moi',
    price: 2190000,
    originalPrice: 2490000,
    discount: 12,
    image: 'assets/images/p2-keychronk3.jpg',
    specs: {
      switch: 'Gateron Low Profile Mechanical Red/Blue',
      layout: '75% siêu mỏng chỉ 17mm',
      connection: 'Bluetooth 5.1 & Type-C có dây',
      led: 'RGB Backlight 22 chế độ động',
      battery: '1550 mAh Li-polymer',
      firmware: 'Hỗ trợ QMK/VIA tùy biến toàn diện'
    },
    shortSpec: 'Low Profile 17mm • QMK/VIA • Mac/Win',
    rating: 4.8,
    reviewsCount: 42,
    description: 'Bàn phím cơ mỏng nhẹ hàng đầu thế giới từ Keychron. Thiết kế công thái học siêu mỏng Low Profile, tương thích hoàn hảo cả macOS và Windows, tuỳ biến gán phím linh hoạt bằng phần mềm VIA trực quan.'
  },
  {
    id: 'gmak-p3',
    name: 'Chuột Gaming Logitech G Pro X Superlight 2 Lightspeed (60g)',
    category: 'mouse',
    group: 'moi',
    price: 3490000,
    originalPrice: 3990000,
    discount: 13,
    image: 'assets/images/p3-superlight2.png',
    specs: {
      sensor: 'HERO 2 Flagship thế hệ mới',
      dpi: '32,000 DPI (500+ IPS, 40G)',
      switch: 'Lightforce Hybrid Quang học - Cơ học',
      connection: 'Lightspeed Wireless & Type-C',
      weight: '60 gram siêu nhẹ cân bằng hoàn hảo',
      pollingRate: '4000Hz (Cập nhật firmware 8000Hz)'
    },
    shortSpec: 'HERO 2 32K DPI • Lightforce Switch • 60g',
    rating: 5.0,
    reviewsCount: 156,
    description: 'Huyền thoại thi đấu Esport thế hệ 2 từ Logitech G. Cảm biến HERO 2 đột phá với khả năng tracking vượt trội, switch lai quang học Lightforce mang lại độ nảy chân thực không bao giờ bị double-click, feet chuột PTFE 100% lướt êm.'
  },
  {
    id: 'gmak-p8',
    name: 'Bàn phím cơ Akko 5075B Plus Tri-Mode Gasket Mount RGB',
    category: 'keyboard',
    group: 'moi',
    price: 1890000,
    originalPrice: 2290000,
    discount: 17,
    image: 'assets/images/p8-akko5075b.jpg',
    specs: {
      switch: 'Akko V3 Cream Yellow Pro Linear',
      layout: '75% (82 phím + Núm xoay Knob kim loại)',
      connection: '3-Mode (Type-C / 2.4GHz / Bluetooth 5.0)',
      led: 'RGB từng phím + Dải LED viền Neon hai bên',
      battery: '3000 mAh',
      structure: 'Gasket Mount đệm silicon êm ái'
    },
    shortSpec: 'Akko Cream Yellow Pro • Núm xoay • LED Viền',
    rating: 4.8,
    reviewsCount: 57,
    description: 'Mẫu bàn phím best-seller của nhà Akko với cấu trúc Gasket Mount êm ái, núm xoay kim loại chỉnh âm lượng sang trọng, dải LED Neon hông sành điệu cùng switch Cream Yellow Pro danh tiếng.'
  },

  // =================== NHÓM 2: SẢN PHẨM BÁN CHẠY (hot) ===================
  {
    id: 'gmak-p4',
    name: 'Bàn phím cơ DareU EK87 Pro Rainbow TKL 87 Phím',
    category: 'keyboard',
    group: 'hot',
    price: 750000,
    originalPrice: 950000,
    discount: 21,
    image: 'assets/images/p4-dareuek87.png',
    specs: {
      switch: 'DareU D-Switch độc quyền (Bền 50M lần nhấn)',
      layout: 'Tenkeyless (TKL 87 phím chuẩn ANSI)',
      connection: 'Dây cáp bọc dù chống đứt 1.8m',
      led: 'Hệ thống LED Rainbow đa hiệu ứng',
      keycap: 'ABS Double-shot xuyên LED vĩnh viễn',
      plate: 'Gia cố tấm kim loại chống cong vênh'
    },
    shortSpec: 'DareU D-Switch • TKL 87 Phím • Giá quốc dân',
    rating: 4.8,
    reviewsCount: 188,
    description: 'Mẫu bàn phím cơ quốc dân dành cho học sinh, sinh viên và các phòng máy gaming. DareU EK87 Pro sở hữu switch cơ học độc quyền bền bỉ, keycap double-shot không mờ chữ và khung phím cứng cáp chịu lực cao.'
  },
  {
    id: 'gmak-p5',
    name: 'Bàn phím cơ FL-Esports CMK75 Tri-Mode TFT Screen Metal Plate',
    category: 'keyboard',
    group: 'hot',
    price: 2150000,
    originalPrice: 2650000,
    discount: 19,
    image: 'assets/images/p5-flesportscmk75.jpg',
    specs: {
      switch: 'TTC Iron Linear / Kailh Box Marshmallow',
      layout: '75% (Trang bị Màn hình TFT 1.14 inch & Núm xoay)',
      connection: '3 Chế độ (Type-C, 2.4GHz không dây, BT 5.0)',
      screen: 'Màn hình màu TFT hiển thị GIF động, pin, ngày giờ',
      plate: 'Tạ lưng kim loại cao cấp, Gasket Mount',
      keycap: 'FSA Profile PBT Double-shot cao cấp'
    },
    shortSpec: 'Màn hình màu TFT • Switch TTC Iron • Tạ kim loại',
    rating: 4.9,
    reviewsCount: 94,
    description: 'Bàn phím cơ hot nhất phân khúc với màn hình màu TFT tùy chỉnh ảnh động GIF cá tính, núm xoay đa năng, kết nối không dây 3 chế độ cực nhạy và tạ kim loại đầm chắc sang trọng.'
  },
  {
    id: 'gmak-p6',
    name: 'Chuột Gaming Razer Viper V3 Pro Ultra-Lightweight 54g',
    category: 'mouse',
    group: 'hot',
    price: 3990000,
    originalPrice: 4490000,
    discount: 11,
    image: 'assets/images/p6-viperv3pro.png',
    specs: {
      sensor: 'Razer Focus Pro 35K Gen-2 Optical Sensor',
      dpi: '35,000 DPI (750 IPS, 70G gia tốc)',
      switch: 'Razer Optical Mouse Switches Gen-3 (90M clicks)',
      connection: 'Razer HyperSpeed Wireless & Dongle 8000Hz',
      weight: '54 gram siêu nhẹ tối ưu bởi tuyển thủ CS2/Valorant',
      pollingRate: 'Thực 8000Hz HyperPolling không dây đi kèm'
    },
    shortSpec: 'Focus Pro 35K • True 8000Hz Wireless • 54g',
    rating: 5.0,
    reviewsCount: 112,
    description: 'Vũ khí tối thượng của các nhà vô địch Valorant Champions và CS2 Major. Trang bị sẵn Razer HyperPolling Wireless Dongle 8000Hz, trọng lượng chỉ 54g chuẩn công thái học đối xứng cho khả năng vẩy chuột tốc độ đỉnh cao.'
  },
  {
    id: 'gmak-p9',
    name: 'Chuột Gaming Attack Shark X3 Tri-Mode Superlight 49g PAW3395',
    category: 'mouse',
    group: 'hot',
    price: 690000,
    originalPrice: 990000,
    discount: 30,
    image: 'assets/images/p9-attacksharkx3.jpg',
    specs: {
      sensor: 'PixArt PAW3395 Flagship Esport Sensor',
      dpi: '26,000 DPI (650 IPS, 50G)',
      switch: 'Kailh GM8.0 Black Mamba (Độ bền 80 triệu lần)',
      connection: '3-Mode (Wireless 2.4G, Bluetooth 5.2, Type-C)',
      weight: '49 gram siêu nhẹ không cần khoét lỗ vỏ',
      battery: '300 mAh (Thời lượng dùng lên đến 70 giờ)'
    },
    shortSpec: 'PAW3395 26K • 49g Superlight • Tri-Mode',
    rating: 4.8,
    reviewsCount: 145,
    description: 'Hiện tượng chuột gaming siêu nhẹ giá rẻ cấu hình khủng hot nhất cộng đồng mạng. Sử dụng mắt đọc cao cấp PixArt PAW3395 26K DPI, trọng lượng siêu nhẹ chỉ 49g, kết nối không dây 3 chế độ mượt mà ổn định.'
  },

  // =================== NHÓM 3: SẢN PHẨM KHUYẾN MÃI (khuyenmai) ===================
  {
    id: 'gmak-p7',
    name: 'Bàn phím cơ Royal Kludge RK61 RGB Hot-swap Tri-Mode 60%',
    category: 'keyboard',
    group: 'khuyenmai',
    price: 680000,
    originalPrice: 990000,
    discount: 31,
    image: 'assets/images/p7-rk61.png',
    specs: {
      switch: 'RK Custom Red/Brown Linear Tactile',
      layout: 'Mini 60% (61 phím siêu gọn nhẹ)',
      connection: '3-Mode (Bluetooth 5.0, 2.4G Wireless, Type-C)',
      led: 'RGB 16.8 triệu màu 18 hiệu ứng đèn',
      feature: 'Hỗ trợ Hot-swap 5-pin thay switch không cần hàn',
      battery: '1450 mAh'
    },
    shortSpec: 'Hot-swap 5-pin • 3-Mode • Layout 60% Mini',
    rating: 4.7,
    reviewsCount: 168,
    description: 'Bàn phím cơ mini 60% nhỏ gọn bán chạy nhất phân khúc phổ thông. Mạch xuôi Hot-swap cho phép dễ dàng mod và thay thế mọi loại switch 3-pin và 5-pin, kết nối linh hoạt tới 3 thiết bị cùng lúc.'
  },
  {
    id: 'gmak-p10',
    name: 'Chuột Gaming DareU A950GM Tri-Mode PAW3395 Kèm Dock Sạc RGB',
    category: 'mouse',
    group: 'khuyenmai',
    price: 950000,
    originalPrice: 1390000,
    discount: 32,
    image: 'assets/images/p10-dareua950gm.png',
    specs: {
      sensor: 'PixArt PAW3395 Pro Gaming Sensor',
      dpi: '26,000 DPI (650 IPS, 50G)',
      switch: 'KBS 2.0 DareU Optical Switch bền bỉ',
      dock: 'Tặng kèm Dock sạc nhanh nam châm có LED RGB viền',
      connection: '3-Mode (2.4G / Bluetooth / Type-C)',
      weight: '60 gram nhẹ đầm tay'
    },
    shortSpec: 'Dock Sạc Nam Châm • PAW3395 26K • Giảm 32%',
    rating: 4.9,
    reviewsCount: 220,
    description: 'Combo siêu hời cho góc máy gaming: Chuột không dây DareU A950GM đi kèm trạm sạc Dock nam châm phát sáng RGB cực ngầu, cảm biến mắt đọc PAW3395 cao cấp hàng đầu cho độ nhạy tuyệt đối.'
  },
  {
    id: 'gmak-p11',
    name: 'Chuột Gaming Pulsar X2V2 Wireless Medium / Mini 53g PAW3395',
    category: 'mouse',
    group: 'khuyenmai',
    price: 1990000,
    originalPrice: 2490000,
    discount: 20,
    image: 'assets/images/p11-pulsarx2v2.png',
    specs: {
      sensor: 'PixArt PAW3395 Sensor Flagship',
      dpi: '26,000 DPI (650 IPS)',
      switch: 'Pulsar Optical Switches chống double-click',
      encoder: 'Pulsar Blue chống bụi siêu êm nảy',
      weight: '53 gram kết cấu khung liền không đục lỗ',
      pollingRate: 'Hỗ trợ 4KHz Polling Rate với Dongle 4K'
    },
    shortSpec: 'Pulsar Optical • Khung liền 53g • PAW3395',
    rating: 4.9,
    reviewsCount: 84,
    description: 'Thương hiệu chuột cao cấp từ Hàn Quốc được đánh giá cao nhất bởi giới reviewer chuột. Form cầm đối xứng công thái học hoàn hảo, switch quang học bấm cực đanh không độ trễ, con lăn mượt mà êm ái.'
  },
  {
    id: 'gmak-p12',
    name: 'Bàn phím cơ MonsGeek M1W V3 Wireless Full Aluminum CNC Gasket',
    category: 'keyboard',
    group: 'khuyenmai',
    price: 2190000,
    originalPrice: 2790000,
    discount: 21,
    image: 'assets/images/p12-monsgeekm1w.png',
    specs: {
      switch: 'Akko V3 Piano Pro / Cream Yellow Pro',
      layout: '75% (82 phím + Núm xoay Knob kim loại)',
      material: 'Khung nhôm Full CNC Anodized nguyên khối nặng 1.9kg',
      connection: '3 Chế độ (Type-C, Wireless 2.4G, Bluetooth 5.0)',
      led: 'RGB từng phím South-facing mạch xuôi',
      battery: '6000 mAh dung lượng lớn'
    },
    shortSpec: 'Full Nhôm CNC 1.9kg • Mạch xuôi • Flash Sale',
    rating: 4.9,
    reviewsCount: 65,
    description: 'Bàn phím cơ khung nhôm nguyên khối nặng gần 2kg của thương hiệu MonsGeek trực thuộc tập đoàn Akko. Cấu trúc Gasket mount êm ái với plate PC/FR4 gõ nhún nhảy, switch Piano Pro bôi trơn sẵn âm thanh thocky ấm áp.'
  }
];

// Helper functions for data access
function getProductById(id) {
  return GMAK_PRODUCTS.find(p => p.id === id);
}

function getProductsByGroup(group) {
  if (!group || group === 'all') return GMAK_PRODUCTS;
  return GMAK_PRODUCTS.filter(p => p.group === group);
}

function getProductsByCategory(category) {
  if (!category || category === 'all') return GMAK_PRODUCTS;
  return GMAK_PRODUCTS.filter(p => p.category === category);
}

function formatPrice(number) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
}
