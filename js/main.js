/**
 * GMAK GAMING GEAR - MAIN APP CONTROLLER
 * Điều khiển luồng hoạt động chính của website, kết nối các module
 */

// Toast notification helper
function showToast(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = '⚡';
  if (type === 'success') icon = '✅';
  if (type === 'error') icon = '⚠️';
  if (type === 'info') icon = 'ℹ️';

  toast.innerHTML = `
    <span style="font-size: 1.2rem;">${icon}</span>
    <span style="font-size: 0.9rem; font-weight: 500;">${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// Quản lý Chế độ Tối / Sáng (Dark / Light Mode)
function initThemeSystem() {
  const savedTheme = localStorage.getItem('gmak_theme') || 'dark';
  applyTheme(savedTheme, false);

  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(newTheme, true);
    });
  }
}

function applyTheme(theme, showNotification = false) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('gmak_theme', theme);

  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) {
    if (theme === 'light') {
      themeBtn.setAttribute('aria-checked', 'true');
      themeBtn.title = 'Đang ở Chế độ Sáng. Gạt công tắc để chuyển sang Chế độ Tối 🌙';
      themeBtn.setAttribute('aria-label', 'Chuyển sang Chế độ Tối');
    } else {
      themeBtn.setAttribute('aria-checked', 'false');
      themeBtn.title = 'Đang ở Chế độ Tối. Gạt công tắc để chuyển sang Chế độ Sáng ☀️';
      themeBtn.setAttribute('aria-label', 'Chuyển sang Chế độ Sáng');
    }
  }

  // Đồng bộ hiệu ứng ShapeGrid nếu đang khởi chạy
  if (window.gmakShapeGrid && typeof window.gmakShapeGrid.setTheme === 'function') {
    window.gmakShapeGrid.setTheme(theme);
  }

  if (showNotification) {
    const msg = theme === 'light' ? 'Đã gạt sang Chế độ Sáng (Light Mode) ☀️' : 'Đã gạt sang Chế độ Tối (Dark Mode) 🌙';
    showToast(msg, 'info');
  }
}

// Khởi tạo các sự kiện chung
document.addEventListener('DOMContentLoaded', () => {
  // 0. Khởi tạo Theme
  initThemeSystem();

  // 1. Mobile Menu Toggle
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });
  }

  // 2. Sticky Header Scroll Effect
  const header = document.querySelector('.site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 30) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // 3. Xử lý mở/đóng Giỏ hàng từ nút Header
  const cartBtn = document.getElementById('headerCartBtn');
  if (cartBtn) {
    cartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openCartDrawer();
    });
  }

  const closeCartBtn = document.getElementById('closeCartDrawer');
  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', closeCartDrawer);
  }

  const cartOverlay = document.getElementById('cartDrawerOverlay');
  if (cartOverlay) {
    cartOverlay.addEventListener('click', closeCartDrawer);
  }

  // 4. Thanh tìm kiếm Header
  initHeaderSearch();

  // 5. Router logic theo từng trang
  initCurrentPage();
});

// Xử lý logic Thanh tìm kiếm Header & Đề xuất gợi ý sản phẩm (Cyber Search Suggestions)
function initHeaderSearch() {
  const form = document.getElementById('headerSearchForm');
  const input = document.getElementById('headerSearchInput');
  const clearBtn = document.getElementById('headerSearchClear');
  const suggestionsBox = document.getElementById('headerSearchSuggestions');
  if (!form || !input) return;

  const isProductsPage = window.location.pathname.toLowerCase().includes('products.html');

  // Chuẩn hóa chuỗi loại bỏ dấu tiếng Việt để tìm kiếm không dấu / có dấu
  function removeVietnameseTones(str) {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  // Hàm render giao diện đề xuất sản phẩm
  function renderSuggestions(query) {
    if (!suggestionsBox) return;
    const trimmed = (query || '').trim();

    if (!trimmed) {
      // Khi ô tìm kiếm rỗng: hiển thị các từ khóa hot
      const hotKeywords = ['Rainy 75', 'Aula F75', 'Logitech', 'Keychron', 'Chuột 4K', 'MonsGeek'];
      suggestionsBox.innerHTML = `
        <div class="suggestion-header">
          <span>🔥 TỪ KHÓA TÌM KIẾM PHỔ BIẾN</span>
        </div>
        <div class="suggestion-empty" style="padding: 12px 14px;">
          <div class="suggestion-tags">
            ${hotKeywords.map(kw => `<span class="suggestion-tag" data-query="${kw}">${kw}</span>`).join('')}
          </div>
        </div>
      `;
      suggestionsBox.style.display = 'block';
      attachTagEvents();
      return;
    }

    const cleanQuery = removeVietnameseTones(trimmed);

    // Lọc các sản phẩm khớp với từ khóa
    const productsList = (typeof GMAK_PRODUCTS !== 'undefined' ? GMAK_PRODUCTS : []);
    const matches = productsList.filter(product => {
      const name = removeVietnameseTones(product.name || '');
      const cat = removeVietnameseTones(product.category === 'keyboard' ? 'ban phim co keyboard' : 'chuot gaming mouse');
      const spec = removeVietnameseTones(product.shortSpec || '');
      const sw = removeVietnameseTones(product.specs && product.specs.switch ? product.specs.switch : '');
      const sensor = removeVietnameseTones(product.specs && product.specs.sensor ? product.specs.sensor : '');
      const desc = removeVietnameseTones(product.description || '');

      return name.includes(cleanQuery) || 
             cat.includes(cleanQuery) || 
             spec.includes(cleanQuery) || 
             sw.includes(cleanQuery) || 
             sensor.includes(cleanQuery) || 
             desc.includes(cleanQuery);
    }).slice(0, 5);

    if (matches.length > 0) {
      const itemsHtml = matches.map(prod => {
        const formattedPrice = typeof formatPrice === 'function' ? formatPrice(prod.price) : `${prod.price.toLocaleString('vi-VN')} đ`;
        const oldPriceHtml = prod.originalPrice ? `<span class="suggestion-old-price">${typeof formatPrice === 'function' ? formatPrice(prod.originalPrice) : `${prod.originalPrice.toLocaleString('vi-VN')} đ`}</span>` : '';
        const discountBadge = prod.discount ? `<span class="suggestion-badge">-${prod.discount}%</span>` : '';
        const catName = prod.category === 'keyboard' ? 'BÀN PHÍM CƠ' : 'CHUỘT GAMING';

        return `
          <a href="product-detail.html?id=${prod.id}" class="suggestion-item">
            <img src="${prod.image}" alt="${prod.name}" class="suggestion-img" onerror="this.src='assets/images/logo.svg'">
            <div class="suggestion-info">
              <div class="suggestion-title">${prod.name}</div>
              <div class="suggestion-meta">${catName} • ${prod.shortSpec || ''}</div>
              <div class="suggestion-price-row">
                <span class="suggestion-price">${formattedPrice}</span>
                ${oldPriceHtml}
                ${discountBadge}
              </div>
            </div>
          </a>
        `;
      }).join('');

      suggestionsBox.innerHTML = `
        <div class="suggestion-header">
          <span>⚡ ĐỀ XUẤT SẢN PHẨM PHÙ HỢP</span>
          <span style="color: var(--text-muted); font-weight: normal;">${matches.length} sản phẩm</span>
        </div>
        <div class="suggestion-list">
          ${itemsHtml}
        </div>
        <a href="products.html?search=${encodeURIComponent(trimmed)}" class="suggestion-footer">
          Xem tất cả kết quả cho "${trimmed}" →
        </a>
      `;
      suggestionsBox.style.display = 'block';
    } else {
      // Không có kết quả
      const hotKeywords = ['Rainy 75', 'Aula F75', 'Logitech', 'Chuột Gaming', 'Bàn phím cơ'];
      suggestionsBox.innerHTML = `
        <div class="suggestion-empty">
          <div style="font-size: 1.5rem; margin-bottom: 6px;">🔍</div>
          <div class="suggestion-empty-title">Không tìm thấy sản phẩm khớp với "<strong>${trimmed}</strong>"</div>
          <p style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 10px;">Gợi ý từ khóa hot:</p>
          <div class="suggestion-tags">
            ${hotKeywords.map(kw => `<span class="suggestion-tag" data-query="${kw}">${kw}</span>`).join('')}
          </div>
        </div>
      `;
      suggestionsBox.style.display = 'block';
      attachTagEvents();
    }
  }

  function attachTagEvents() {
    if (!suggestionsBox) return;
    const tags = suggestionsBox.querySelectorAll('.suggestion-tag');
    tags.forEach(tag => {
      tag.addEventListener('click', (e) => {
        e.stopPropagation();
        const kw = tag.getAttribute('data-query');
        if (kw) {
          input.value = kw;
          if (clearBtn) clearBtn.style.display = 'flex';
          renderSuggestions(kw);
          if (isProductsPage && typeof ProductFilterState !== 'undefined') {
            ProductFilterState.searchQuery = kw;
            const catalogSearch = document.getElementById('catalogSearch');
            if (catalogSearch) catalogSearch.value = kw;
            if (typeof applyFilters === 'function') applyFilters();
          }
        }
      });
    });
  }

  // Cập nhật trạng thái khi gõ
  input.addEventListener('input', (e) => {
    const val = e.target.value;
    if (clearBtn) {
      clearBtn.style.display = val.trim() ? 'flex' : 'none';
    }

    renderSuggestions(val);

    if (isProductsPage && typeof ProductFilterState !== 'undefined') {
      ProductFilterState.searchQuery = val.trim();
      const catalogSearch = document.getElementById('catalogSearch');
      if (catalogSearch && catalogSearch.value !== val) {
        catalogSearch.value = val;
      }
      if (typeof applyFilters === 'function') {
        applyFilters();
      }
    }
  });

  // Hiển thị gợi ý khi focus vào ô tìm kiếm
  input.addEventListener('focus', () => {
    renderSuggestions(input.value);
  });

  // Sự kiện bấm nút X để xóa tìm kiếm
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.style.display = 'none';
      input.focus();
      renderSuggestions('');
      if (isProductsPage && typeof ProductFilterState !== 'undefined') {
        ProductFilterState.searchQuery = '';
        const catalogSearch = document.getElementById('catalogSearch');
        if (catalogSearch) catalogSearch.value = '';
        if (typeof applyFilters === 'function') {
          applyFilters();
        }
      }
    });
  }

  // Ẩn dropdown khi click bên ngoài form
  document.addEventListener('click', (e) => {
    if (!form.contains(e.target) && (!suggestionsBox || !suggestionsBox.contains(e.target))) {
      if (suggestionsBox) suggestionsBox.style.display = 'none';
    }
  });

  // Nhấn ESC để đóng gợi ý
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && suggestionsBox) {
      suggestionsBox.style.display = 'none';
    }
  });

  // Sự kiện gửi form tìm kiếm
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (suggestionsBox) suggestionsBox.style.display = 'none';
    const query = input.value.trim();
    if (isProductsPage) {
      if (typeof ProductFilterState !== 'undefined') {
        ProductFilterState.searchQuery = query;
        const catalogSearch = document.getElementById('catalogSearch');
        if (catalogSearch) catalogSearch.value = query;
        if (typeof applyFilters === 'function') {
          applyFilters();
        }
        const newUrl = query ? `products.html?search=${encodeURIComponent(query)}` : 'products.html';
        window.history.pushState({ search: query }, '', newUrl);
      }
    } else {
      if (query) {
        window.location.href = `products.html?search=${encodeURIComponent(query)}`;
      } else {
        window.location.href = `products.html`;
      }
    }
  });
}

// Điều phối khởi tạo theo từng trang cụ thể
function initCurrentPage() {
  const path = window.location.pathname.toLowerCase();

  if (path.includes('products.html')) {
    initCatalogPage();
  } else if (path.includes('product-detail.html')) {
    initProductDetailPage();
  } else if (path.includes('contact.html')) {
    initContactPage();
  } else if (path.includes('keyboard-tester.html')) {
    // Trang Keyboard Tester đã được khởi tạo qua js/keyboard-tester.js
  } else if (path.includes('welcome.html')) {
    // Trang giới thiệu đã được khởi tạo qua js/auth-gateway.js
  } else {
    // Mặc định là Trang chủ index.html
    initHomePage();
  }
}

/* ==========================================================================
   TRANG CHỦ (index.html)
   ========================================================================== */
function initHomePage() {
  // Render 3 nhóm sản phẩm chính theo Y1.2:
  // 1. Sản phẩm mới
  renderProducts('gridNewProducts', getProductsByGroup('moi'));
  
  // 2. Sản phẩm hot / bán chạy
  renderProducts('gridHotProducts', getProductsByGroup('hot'));

  // 3. Sản phẩm khuyến mãi Flash Sale
  renderProducts('gridSaleProducts', getProductsByGroup('khuyenmai'));

  // Tabs lọc nhanh trên trang chủ
  const tabs = document.querySelectorAll('.product-tabs .tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const group = tab.getAttribute('data-group');
      const filtered = getProductsByGroup(group);
      renderProducts('gridFeaturedProducts', filtered);
    });
  });

  // Render danh sách nổi bật mặc định
  renderProducts('gridFeaturedProducts', GMAK_PRODUCTS);

  // Khởi tạo hiệu ứng ShapeGrid nền trang chủ & Controller
  initHomePageShapeGrid();
}

/**
 * Khởi tạo hiệu ứng ShapeGrid từ React Bits trên nền trang chủ GMAK
 * Đảm bảo các lớp z-index để không bao giờ đè lên sản phẩm
 */
function initHomePageShapeGrid() {
  const container = document.getElementById('shapeGridBg');
  if (!container || typeof ShapeGrid !== 'function') return;

  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  const isLight = currentTheme === 'light';

  window.gmakShapeGrid = new ShapeGrid(container, {
    shape: 'square',
    cellSize: 44,
    lineWidth: 1,
    direction: 'diagonal',
    speed: 0.35,
    lineColor: isLight ? 'rgba(2, 132, 199, 0.12)' : 'rgba(14, 165, 233, 0.06)',
    hoverColor: isLight ? '#0284c7' : '#0ea5e9',
    hoverFillColor: isLight ? '#0284c7' : '#0ea5e9',
    fillOpacity: 0.12,
    rainbow: false,
    tiltX: 0,
    tiltY: 0,
    radius: 1.6,
    trail: 0.65,
    glow: 0.35,
    twinkle: 0.15,
    fade: 0, // Không cắt góc biên để lưới phủ toàn nền mượt mà
    clickCascade: true,
    intro: true,
    opacity: 1,
    backgroundColor: 'transparent'
  });

  // Khởi tạo bảng điều khiển tương tác nổi
  initShapeGridWidget();
}

function initShapeGridWidget() {
  const widget = document.getElementById('shapeGridWidget');
  const toggleBtn = document.getElementById('shapeGridToggleBtn');
  const closeBtn = document.getElementById('shapeGridCloseBtn');
  const currentLabel = document.getElementById('shapeGridCurrentLabel');
  if (!widget || !toggleBtn || !window.gmakShapeGrid) return;

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    widget.classList.toggle('open');
    const isOpen = widget.classList.contains('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      widget.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  }

  document.addEventListener('click', (e) => {
    if (!widget.contains(e.target)) {
      widget.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }
  });

  // Các nút chọn shape hình học
  const shapeButtons = widget.querySelectorAll('.shape-btn[data-shape]');
  shapeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const shape = btn.getAttribute('data-shape');
      shapeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.gmakShapeGrid.setShape(shape);
      if (currentLabel) {
        currentLabel.textContent = `ShapeGrid: ${shape.charAt(0).toUpperCase() + shape.slice(1)}`;
      }
      showToast(`Đã đổi hình học ShapeGrid: ${shape.toUpperCase()} ✨`, 'info');
    });
  });

  // Các nút chọn hướng trôi
  const dirButtons = widget.querySelectorAll('.shape-btn[data-dir]');
  dirButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const dir = btn.getAttribute('data-dir');
      dirButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.gmakShapeGrid.setDirection(dir);
    });
  });

  // Nút bật/tắt Rainbow
  const rainbowBtn = document.getElementById('shapeGridRainbowBtn');
  if (rainbowBtn) {
    rainbowBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.gmakShapeGrid.toggleRainbow();
      const isActive = window.gmakShapeGrid.settings.rainbow;
      rainbowBtn.classList.toggle('active', isActive);
      showToast(isActive ? 'Đã bật hiệu ứng 🌈 Rainbow Glow' : 'Đã tắt hiệu ứng Rainbow', 'info');
    });
  }

  // Nút điều chỉnh tốc độ trôi
  const speedBtn = document.getElementById('shapeGridSpeedBtn');
  let speedLevel = 1;
  if (speedBtn) {
    speedBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      speedLevel = (speedLevel + 1) % 3;
      if (speedLevel === 1) {
        window.gmakShapeGrid.setSpeed(0.35);
        speedBtn.innerHTML = '<span>⚡</span> Tốc độ: 1x';
      } else if (speedLevel === 2) {
        window.gmakShapeGrid.setSpeed(0.85);
        speedBtn.innerHTML = '<span>⚡</span> Tốc độ: 2.5x';
      } else {
        window.gmakShapeGrid.setSpeed(0);
        speedBtn.innerHTML = '<span>⚡</span> Tốc độ: 0x';
      }
    });
  }

  // Nút Tạm dừng / Tiếp tục
  const pauseBtn = document.getElementById('shapeGridPauseBtn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.gmakShapeGrid.togglePause();
      const isPaused = window.gmakShapeGrid.settings.paused;
      pauseBtn.classList.toggle('active', isPaused);
      pauseBtn.innerHTML = isPaused ? '<span>▶️</span> Tiếp tục' : '<span>⏸️</span> Tạm dừng';
    });
  }
}

/* ==========================================================================
   TRANG DANH MỤC SẢN PHẨM (products.html)
   ========================================================================== */
function initCatalogPage() {
  const containerId = 'catalogProductsGrid';
  const searchInput = document.getElementById('catalogSearch');
  const sortSelect = document.getElementById('catalogSort');
  const categoryInputs = document.querySelectorAll('input[name="categoryFilter"]');
  const connectionInputs = document.querySelectorAll('input[name="connectionFilter"]');
  const priceInputs = document.querySelectorAll('input[name="priceFilter"]');
  const resetBtn = document.getElementById('resetFiltersBtn');
  const breadcrumbCurrent = document.getElementById('catalogBreadcrumbCurrent');
  const navLinks = document.querySelectorAll('#navMenu .nav-link');

  // Đọc category và search từ URL query (nếu có: ?cat=keyboard hoặc ?search=aula)
  const urlParams = new URLSearchParams(window.location.search);
  const initialCat = urlParams.get('cat') || 'all';
  const initialSearch = urlParams.get('search') || urlParams.get('q') || '';

  if (initialSearch) {
    ProductFilterState.searchQuery = initialSearch;
    if (searchInput) searchInput.value = initialSearch;
    const headerInput = document.getElementById('headerSearchInput');
    if (headerInput) {
      headerInput.value = initialSearch;
      const clearBtn = document.getElementById('headerSearchClear');
      if (clearBtn) clearBtn.style.display = 'flex';
    }
  }

  function syncCategoryNav(cat, updateHistory = false) {
    const validCat = (cat === 'keyboard' || cat === 'mouse') ? cat : 'all';
    ProductFilterState.category = validCat;

    // 1. Cập nhật gạch chân active trên thanh menu Header chính xác theo danh mục
    navLinks.forEach(link => {
      const linkCat = link.getAttribute('data-category');
      const href = link.getAttribute('href') || '';
      
      let shouldActive = false;
      if (linkCat) {
        shouldActive = (linkCat === validCat);
      } else if (validCat === 'keyboard' && href.includes('cat=keyboard')) {
        shouldActive = true;
      } else if (validCat === 'mouse' && href.includes('cat=mouse')) {
        shouldActive = true;
      } else if (validCat === 'all' && (href === 'products.html' || href.endsWith('/products.html'))) {
        shouldActive = true;
      }

      link.classList.toggle('active', shouldActive);
    });

    // 2. Đồng bộ radio button chọn danh mục ở sidebar bộ lọc
    categoryInputs.forEach(input => {
      input.checked = (input.value === validCat);
    });

    // 3. Cập nhật breadcrumb điều hướng
    if (breadcrumbCurrent) {
      if (validCat === 'keyboard') {
        breadcrumbCurrent.textContent = 'BÀN PHÍM CƠ (KEYBOARD)';
      } else if (validCat === 'mouse') {
        breadcrumbCurrent.textContent = 'CHUỘT GAMING (MOUSE)';
      } else {
        breadcrumbCurrent.textContent = 'HỆ SINH THÁI GEAR GMAK';
      }
    }

    // 4. Cập nhật URL thanh địa chỉ mà không reload trang (tránh giật lag giao diện)
    if (updateHistory) {
      const newUrl = validCat === 'all' ? 'products.html' : `products.html?cat=${validCat}`;
      window.history.pushState({ cat: validCat }, '', newUrl);
    }
  }

  function applyFilters() {
    const filtered = filterAndSortProducts(GMAK_PRODUCTS);
    renderProducts(containerId, filtered);

    // Cập nhật số lượng sản phẩm hiển thị
    const countEl = document.getElementById('catalogProductCount');
    if (countEl) {
      countEl.textContent = `Hiển thị ${filtered.length} sản phẩm`;
    }
  }

  // Khởi tạo trạng thái danh mục ban đầu theo URL
  syncCategoryNav(initialCat, false);

  // Bắt sự kiện click các menu header để chuyển đổi danh mục mượt mà không reload trang (fix triệt để lỗi giật)
  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href.includes('products.html')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        let targetCat = 'all';
        if (href.includes('cat=keyboard')) {
          targetCat = 'keyboard';
        } else if (href.includes('cat=mouse')) {
          targetCat = 'mouse';
        }

        syncCategoryNav(targetCat, true);
        applyFilters();
      });
    }
  });

  // Hỗ trợ nút Back / Forward trên trình duyệt
  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('cat') || 'all';
    syncCategoryNav(cat, false);
    applyFilters();
  });

  // Lắng nghe thay đổi tìm kiếm (live search)
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      ProductFilterState.searchQuery = e.target.value;
      const headerInput = document.getElementById('headerSearchInput');
      if (headerInput && headerInput.value !== e.target.value) {
        headerInput.value = e.target.value;
        const clearBtn = document.getElementById('headerSearchClear');
        if (clearBtn) clearBtn.style.display = e.target.value ? 'flex' : 'none';
      }
      applyFilters();
    });
  }

  // Lắng nghe thay đổi sắp xếp
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      ProductFilterState.sortBy = e.target.value;
      applyFilters();
    });
  }

  // Lắng nghe chọn danh mục từ sidebar bộ lọc
  categoryInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      if (e.target.checked) {
        syncCategoryNav(e.target.value, true);
        applyFilters();
      }
    });
  });

  // Lắng nghe chọn kết nối
  connectionInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      if (e.target.checked) {
        ProductFilterState.connection = e.target.value;
        applyFilters();
      }
    });
  });

  // Lắng nghe chọn khoảng giá
  priceInputs.forEach(input => {
    input.addEventListener('change', (e) => {
      if (e.target.checked) {
        ProductFilterState.priceRange = e.target.value;
        applyFilters();
      }
    });
  });

  // Nút đặt lại bộ lọc
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      syncCategoryNav('all', true);
      ProductFilterState.connection = 'all';
      ProductFilterState.priceRange = 'all';
      ProductFilterState.searchQuery = '';
      ProductFilterState.sortBy = 'default';

      if (searchInput) searchInput.value = '';
      if (sortSelect) sortSelect.value = 'default';
      
      const headerInput = document.getElementById('headerSearchInput');
      if (headerInput) headerInput.value = '';
      const clearBtn = document.getElementById('headerSearchClear');
      if (clearBtn) clearBtn.style.display = 'none';

      document.querySelector('input[name="connectionFilter"][value="all"]').checked = true;
      document.querySelector('input[name="priceFilter"][value="all"]').checked = true;

      applyFilters();
      showToast('Đã đặt lại toàn bộ bộ lọc!', 'info');
    });
  }

  applyFilters();
}

/* ==========================================================================
   TRANG CHI TIẾT SẢN PHẨM (product-detail.html)
   ========================================================================== */
function initProductDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'gmak-p1';
  const product = getProductById(productId);

  if (!product) {
    document.getElementById('detailContainer').innerHTML = `
      <div style="text-align: center; padding: 60px 20px;">
        <h2 style="font-family: var(--font-heading); color: var(--neon-pink); margin-bottom: 16px;">Sản phẩm không tồn tại</h2>
        <a href="products.html" class="btn btn-primary">QUAY LẠI CỬA HÀNG</a>
      </div>
    `;
    return;
  }

  // Điền dữ liệu vào giao diện chi tiết
  document.title = `${product.name} - GMAK Gaming Gear`;
  const imgEl = document.getElementById('detailMainImg');
  const titleEl = document.getElementById('detailTitle');
  const priceEl = document.getElementById('detailPrice');
  const oldPriceEl = document.getElementById('detailOldPrice');
  const descEl = document.getElementById('detailDesc');
  const specsTableEl = document.getElementById('detailSpecsTable');
  const catBreadcrumb = document.getElementById('detailCatBreadcrumb');

  // Đồng bộ active menu theo phân loại sản phẩm
  const navLinks = document.querySelectorAll('#navMenu .nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href') || '';
    if (product.category === 'keyboard' && href.includes('cat=keyboard')) {
      link.classList.add('active');
    } else if (product.category === 'mouse' && href.includes('cat=mouse')) {
      link.classList.add('active');
    } else if (href.includes('products.html') && !href.includes('cat=')) {
      link.classList.remove('active');
    }
  });

  if (imgEl) imgEl.src = product.image;
  if (titleEl) titleEl.textContent = product.name;
  if (priceEl) priceEl.textContent = formatPrice(product.price);
  if (oldPriceEl && product.originalPrice) {
    oldPriceEl.textContent = formatPrice(product.originalPrice);
  }
  if (descEl) descEl.textContent = product.description;
  if (catBreadcrumb) {
    catBreadcrumb.textContent = product.category === 'keyboard' ? 'Bàn phím cơ' : 'Chuột gaming';
    catBreadcrumb.href = `products.html?cat=${product.category}`;
  }

  // Render bảng thông số kỹ thuật chi tiết
  if (specsTableEl && product.specs) {
    const specKeyMap = {
      switch: 'Switch / Công tắc cơ',
      layout: 'Layout / Kích thước',
      connection: 'Chuẩn kết nối',
      led: 'Hệ thống LED RGB',
      battery: 'Dung lượng Pin',
      keycap: 'Chất liệu Keycap',
      sensor: 'Cảm biến (Sensor)',
      dpi: 'Độ phân giải DPI',
      weight: 'Trọng lượng',
      pollingRate: 'Tần số phản hồi (Polling Rate)',
      material: 'Chất liệu thân vỏ',
      structure: 'Cấu trúc Gasket / Phím',
      screen: 'Màn hình hiển thị',
      plate: 'Plate / Tạ kim loại',
      dock: 'Trạm sạc / Phụ kiện',
      gift: 'Quà tặng kèm',
      warranty: 'Bảo hành chính hãng',
      firmware: 'Phần mềm tùy biến'
    };

    specsTableEl.innerHTML = Object.entries(product.specs).map(([key, val]) => `
      <tr>
        <td>${specKeyMap[key] || key}</td>
        <td>${val}</td>
      </tr>
    `).join('');
  }

  // Điều khiển tăng giảm số lượng mua
  const qtyInput = document.getElementById('detailQty');
  const btnPlus = document.getElementById('detailQtyPlus');
  const btnMinus = document.getElementById('detailQtyMinus');

  if (btnPlus && qtyInput) {
    btnPlus.addEventListener('click', () => {
      qtyInput.value = parseInt(qtyInput.value, 10) + 1;
    });
  }
  if (btnMinus && qtyInput) {
    btnMinus.addEventListener('click', () => {
      const val = parseInt(qtyInput.value, 10);
      if (val > 1) qtyInput.value = val - 1;
    });
  }

  // Nút thêm vào giỏ hàng
  const addCartBtn = document.getElementById('detailAddToCartBtn');
  if (addCartBtn) {
    addCartBtn.addEventListener('click', () => {
      const qty = parseInt(qtyInput ? qtyInput.value : 1, 10) || 1;
      addToCart(product.id, qty);
    });
  }

  // Nút so sánh nhanh
  const compareBtn = document.getElementById('detailCompareBtn');
  if (compareBtn) {
    compareBtn.addEventListener('click', () => {
      toggleCompareProduct(product.id);
    });
  }

  // Khởi tạo đánh giá sao và danh sách nhận xét
  setupReviewStarsInteraction();
  renderReviewsList(product.id);

  const reviewForm = document.getElementById('reviewForm');
  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => handleReviewSubmit(e, product.id));
  }

  // Render sản phẩm cùng loại liên quan
  const related = GMAK_PRODUCTS.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
  renderProducts('gridRelatedProducts', related);
}

/* ==========================================================================
   TRANG LIÊN HỆ (contact.html)
   ========================================================================== */
function initContactPage() {
  const geoBtn = document.getElementById('btnFindShowroom');
  if (geoBtn) {
    geoBtn.addEventListener('click', findNearestShowroom);
  }
}
