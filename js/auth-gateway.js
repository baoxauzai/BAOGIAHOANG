/**
 * GMAK GAMING GEAR - WELCOME GATEWAY & AUTHENTICATION CONTROLLER
 * 
 * Features:
 * 1. Màn hình giới thiệu khi mới vào (Welcome Gateway Overlay / Splash Intro)
 * 2. Nút xem trang chủ không cần đăng nhập (Guest Experience)
 * 3. Nút đăng nhập / đăng ký tài khoản (Login / Register Modal)
 * 4. Lưu trạng thái đăng nhập LocalStorage & Demo Account 1-Click
 * 5. Cập nhật giao diện người dùng trên Header (Avatar, Dropdown, Đăng xuất)
 */

(function() {
  'use strict';

  // Danh sách tài khoản demo có sẵn
  const DEMO_ACCOUNTS = [
    {
      email: 'gamer@gmak.vn',
      username: 'gamer_pro',
      password: '123',
      name: 'Hoàng Gia Bảo (Gamer VIP)',
      role: 'VIP Member',
      avatar: '👑'
    },
    {
      email: 'demo@gmak.vn',
      username: 'demo_user',
      password: '123',
      name: 'Thành Viên Trải Nghiệm',
      role: 'Member',
      avatar: '🎮'
    }
  ];

  /* ==========================================================================
     1. QUẢN LÝ PHIÊN ĐĂNG NHẬP (USER SESSION)
     ========================================================================== */
  function getCurrentUser() {
    try {
      const data = localStorage.getItem('gmak_user');
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem('gmak_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('gmak_user');
    }
    renderHeaderUserUI();
  }

  function getStoredUsers() {
    try {
      const db = localStorage.getItem('gmak_users_db');
      return db ? JSON.parse(db) : [...DEMO_ACCOUNTS];
    } catch (e) {
      return [...DEMO_ACCOUNTS];
    }
  }

  function saveStoredUsers(users) {
    localStorage.setItem('gmak_users_db', JSON.stringify(users));
  }

  /* ==========================================================================
     2. GIAO DIỆN HEADER TÀI KHOẢN (USER BADGE TRÊN HEADER)
     ========================================================================== */
  function renderHeaderUserUI() {
    const user = getCurrentUser();
    const container = document.getElementById('userAccountWrapper');
    if (!container) return;

    if (user) {
      // Đã đăng nhập: hiển thị avatar và menu tài khoản
      container.innerHTML = `
        <div class="user-profile-badge" id="userProfileBtn" title="Tài khoản: ${user.name}">
          <span class="user-avatar-circle">${user.avatar || '👤'}</span>
          <span class="user-name-text">${user.name}</span>
          <span style="font-size: 0.65rem; color: var(--neon-cyan);">▾</span>

          <!-- Dropdown menu -->
          <div class="user-account-dropdown" id="userAccountDropdown">
            <div class="user-dropdown-header">
              <strong>${user.name}</strong>
              <span class="user-badge-vip">${user.role || 'Thành viên'}</span>
            </div>
            <button class="user-dropdown-item" onclick="window.location.href='welcome.html'; return false;">
              <span>🌌</span> Màn hình chờ Hyperspeed
            </button>
            <button class="user-dropdown-item" onclick="openCartDrawer(); return false;">
              <span>🛒</span> Xem giỏ hàng
            </button>
            <button class="user-dropdown-item" onclick="showToast('Tài khoản: ' + '${user.email}' + ' đang hoạt động bình thường.', 'info'); return false;">
              <span>⚙️</span> Cài đặt tài khoản
            </button>
            <div style="border-top: 1px solid var(--border-subtle); margin: 4px 0;"></div>
            <button class="user-dropdown-item logout-item" id="btnLogoutUser">
              <span>⏻</span> Đăng xuất
            </button>
          </div>
        </div>
      `;

      // Event toggle dropdown
      const profileBtn = document.getElementById('userProfileBtn');
      const dropdown = document.getElementById('userAccountDropdown');
      if (profileBtn && dropdown) {
        profileBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          dropdown.classList.toggle('show');
        });
      }

      // Event logout
      const logoutBtn = document.getElementById('btnLogoutUser');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          handleLogout();
        });
      }
    } else {
      // Chưa đăng nhập (Khách vãng lai): hiển thị nút ĐĂNG NHẬP
      container.innerHTML = `
        <button class="btn btn-outline btn-sm user-login-btn" id="headerLoginBtn" type="button">
          <span>🔑</span> ĐĂNG NHẬP
        </button>
      `;

      const loginBtn = document.getElementById('headerLoginBtn');
      if (loginBtn) {
        loginBtn.addEventListener('click', () => {
          openAuthModal('login');
        });
      }
    }
  }

  function handleLogout() {
    setCurrentUser(null);
    if (typeof showToast === 'function') {
      showToast('Đã đăng xuất tài khoản. Bạn đang xem với tư cách Khách vãng lai.', 'info');
    }
  }

  // Đóng dropdown khi click ngoài
  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('userAccountDropdown');
    const profileBtn = document.getElementById('userProfileBtn');
    if (dropdown && profileBtn && !profileBtn.contains(e.target)) {
      dropdown.classList.remove('show');
    }
  });

  /* ==========================================================================
     3. MÀN HÌNH GIỚI THIỆU KHI MỚI VÀO (WELCOME GATEWAY OVERLAY)
     ========================================================================== */
  function createGatewayOverlayHtml() {
    return `
      <div class="welcome-gateway-overlay" id="welcomeGatewayOverlay">
        <div class="welcome-gateway-card">
          <!-- Logo & Badges -->
          <div class="gateway-logo-wrap">
            <img src="assets/images/logo.svg?v=2" alt="GMAK Gaming Gear" class="gateway-logo-img">
          </div>
          <div class="gateway-badge">
            <span>🔥 THẾ GIỚI GAMING GEAR ĐỈNH CAO • VIỆT NAM</span>
          </div>

          <!-- Tiêu đề & Lời giới thiệu -->
          <h2 class="gateway-title">
            Chào mừng đến với <span class="gateway-title-accent">GMAK Store</span>
          </h2>
          <p class="gateway-intro-text">
            GMAK Store là điểm đến hàng đầu dành cho game thủ Esport và tín đồ bàn phím cơ custom. Khám phá các mẫu phím cơ Rainy 75, chuột PAW3395 4K siêu nhẹ, switch cơ học độc quyền và trải nghiệm công cụ Keyboard Tester Realtime phản hồi 0ms.
          </p>

          <!-- 3 Điểm nổi bật (Highlights) -->
          <div class="gateway-highlights">
            <div class="gateway-highlight-item">
              <div class="gateway-highlight-icon">🛡️</div>
              <div class="gateway-highlight-title">100% Chính Hãng</div>
              <p class="gateway-highlight-desc">Bảo hành 24 tháng chính hãng, 1 đổi 1 trong 30 ngày cho mọi lỗi kỹ thuật.</p>
            </div>

            <div class="gateway-highlight-item">
              <div class="gateway-highlight-icon">⌨️</div>
              <div class="gateway-highlight-title">Keyboard Tester 0ms</div>
              <p class="gateway-highlight-desc">Công cụ độc quyền test phím cơ realtime, mô phỏng âm thanh Thock/Clicky và đo NKRO.</p>
            </div>

            <div class="gateway-highlight-item">
              <div class="gateway-highlight-icon">🎁</div>
              <div class="gateway-highlight-title">Đãi Ngộ Thành Viên</div>
              <p class="gateway-highlight-desc">Tặng voucher 100k cho thành viên mới, tích điểm đổi switch giới hạn khi đăng nhập.</p>
            </div>
          </div>

          <!-- Nút hành động chính: Đăng nhập vs Xem trang chủ không cần đăng nhập -->
          <div class="gateway-actions-row">
            <div class="gateway-buttons-group">
              <button type="button" class="btn-gateway-login" id="btnGatewayLogin">
                <span>🔑</span> ĐĂNG NHẬP / ĐĂNG KÝ
              </button>
              <button type="button" class="btn-gateway-guest" id="btnGatewayGuest">
                <span>🌐</span> VÀO TRANG CHỦ (KHÔNG CẦN ĐĂNG NHẬP) →
              </button>
            </div>

            <div class="gateway-options-subtext">
              <label class="gateway-checkbox-label">
                <input type="checkbox" id="chkDontShowGatewayAgain">
                <span>Không hiển thị lại màn hình này trong các lần truy cập sau</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function initWelcomeGateway() {
    // Chỉ tự động hiển thị trên index.html (hoặc welcome.html) nếu chưa từng ẩn
    const path = window.location.pathname.toLowerCase();
    const isWelcomePage = path.includes('welcome.html');
    const isHomePage = path.endsWith('/') || path.includes('index.html') || (!path.includes('products') && !path.includes('product-detail') && !path.includes('contact') && !path.includes('keyboard-tester'));

    if (isWelcomePage) {
      // Trên trang welcome.html: Giao diện Hyperspeed 3D toàn màn hình, không hiện box overlay
      return;
    }

    // Kiểm tra xem đã có sẵn DOM chưa trên index.html
    let overlay = document.getElementById('welcomeGatewayOverlay');
    if (!overlay && isHomePage) {
      document.body.insertAdjacentHTML('beforeend', createGatewayOverlayHtml());
      overlay = document.getElementById('welcomeGatewayOverlay');
    }

    if (!overlay) return;

    // Gắn sự kiện cho các nút trong Gateway
    const btnLogin = document.getElementById('btnGatewayLogin');
    const btnGuest = document.getElementById('btnGatewayGuest');
    const chkDontShow = document.getElementById('chkDontShowGatewayAgain');

    if (btnLogin) {
      btnLogin.addEventListener('click', () => {
        closeWelcomeGateway();
        openAuthModal('login');
      });
    }

    if (btnGuest) {
      btnGuest.addEventListener('click', () => {
        if (chkDontShow && chkDontShow.checked) {
          localStorage.setItem('gmak_gateway_dismissed', 'true');
        }
        closeWelcomeGateway();
        if (typeof showToast === 'function') {
          showToast('Chào mừng bạn! Đang duyệt web dưới tư cách Khách vãng lai.', 'info');
        }
      });
    }

    // Kiểm tra xem có nên tự mở hay không trên index.html
    const user = getCurrentUser();
    const isDismissed = localStorage.getItem('gmak_gateway_dismissed') === 'true';

    if (isHomePage) {
      // Trên index.html: không tự động mở box overlay cũ nữa vì đã có màn hình chờ Hyperspeed welcome.html
      overlay.style.display = 'none';
      overlay.classList.add('fade-out');
    }
  }

  function openWelcomeGateway() {
    window.location.href = 'welcome.html';
  }

  function closeWelcomeGateway() {
    const overlay = document.getElementById('welcomeGatewayOverlay');
    if (overlay) {
      overlay.classList.add('fade-out');
      setTimeout(() => {
        overlay.style.display = 'none';
      }, 400);
    }
  }

  /* ==========================================================================
     4. AUTH MODAL (ĐĂNG NHẬP / ĐĂNG KÝ)
     ========================================================================== */
  function createAuthModalHtml() {
    return `
      <div class="auth-modal-overlay" id="authModalOverlay">
        <div class="auth-modal-box">
          <button type="button" class="auth-modal-close" id="btnAuthClose">✕</button>

          <!-- Tabs Đăng nhập & Đăng ký -->
          <div class="auth-tabs">
            <button type="button" class="auth-tab-btn active" id="tabBtnLogin">ĐĂNG NHẬP</button>
            <button type="button" class="auth-tab-btn" id="tabBtnRegister">ĐĂNG KÝ MỚI</button>
          </div>

          <!-- Form Đăng nhập -->
          <form id="formLogin" class="auth-form-body">
            <div class="auth-demo-hint">
              <div>
                <strong>💡 Tài khoản mẫu:</strong><br>
                <span>gamer@gmak.vn / 123</span>
              </div>
              <button type="button" class="btn-fill-demo" id="btnFillDemoAcc">
                Điền nhanh
              </button>
            </div>

            <div class="auth-field-group">
              <label class="auth-label" for="loginEmail">Email / Tên đăng nhập</label>
              <input type="text" id="loginEmail" class="auth-input" placeholder="Ví dụ: gamer@gmak.vn" required autocomplete="username">
            </div>

            <div class="auth-field-group">
              <label class="auth-label" for="loginPassword">Mật khẩu</label>
              <input type="password" id="loginPassword" class="auth-input" placeholder="Nhập mật khẩu..." required autocomplete="current-password">
            </div>

            <button type="submit" class="btn-auth-submit">
              ĐĂNG NHẬP VÀO GMAK →
            </button>
          </form>

          <!-- Form Đăng ký -->
          <form id="formRegister" class="auth-form-body" style="display: none;">
            <div class="auth-field-group">
              <label class="auth-label" for="regName">Họ và tên</label>
              <input type="text" id="regName" class="auth-input" placeholder="Ví dụ: Nguyễn Văn A" required>
            </div>

            <div class="auth-field-group">
              <label class="auth-label" for="regEmail">Địa chỉ Email</label>
              <input type="email" id="regEmail" class="auth-input" placeholder="name@example.com" required>
            </div>

            <div class="auth-field-group">
              <label class="auth-label" for="regPassword">Mật khẩu</label>
              <input type="password" id="regPassword" class="auth-input" placeholder="Tối thiểu 3 ký tự..." required minlength="3">
            </div>

            <button type="submit" class="btn-auth-submit">
              TẠO TÀI KHOẢN MỚI →
            </button>
          </form>
        </div>
      </div>
    `;
  }

  function initAuthModal() {
    let overlay = document.getElementById('authModalOverlay');
    if (!overlay) {
      document.body.insertAdjacentHTML('beforeend', createAuthModalHtml());
      overlay = document.getElementById('authModalOverlay');
    }

    const btnClose = document.getElementById('btnAuthClose');
    const tabLogin = document.getElementById('tabBtnLogin');
    const tabRegister = document.getElementById('tabBtnRegister');
    const formLogin = document.getElementById('formLogin');
    const formRegister = document.getElementById('formRegister');
    const btnFillDemo = document.getElementById('btnFillDemoAcc');

    if (btnClose) {
      btnClose.addEventListener('click', closeAuthModal);
    }

    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeAuthModal();
      });
    }

    // Switch tabs
    if (tabLogin && tabRegister && formLogin && formRegister) {
      tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        formLogin.style.display = 'block';
        formRegister.style.display = 'none';
      });

      tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        formLogin.style.display = 'none';
        formRegister.style.display = 'block';
      });
    }

    // Fill demo account
    if (btnFillDemo) {
      btnFillDemo.addEventListener('click', () => {
        const emailInput = document.getElementById('loginEmail');
        const passInput = document.getElementById('loginPassword');
        if (emailInput && passInput) {
          emailInput.value = 'gamer@gmak.vn';
          passInput.value = '123';
          if (typeof showToast === 'function') {
            showToast('Đã điền tài khoản mẫu: gamer@gmak.vn / 123', 'info');
          }
        }
      });
    }

    // Handle Login Submit
    if (formLogin) {
      formLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const pass = document.getElementById('loginPassword').value.trim();

        const users = getStoredUsers();
        const match = users.find(u => (u.email.toLowerCase() === email.toLowerCase() || u.username === email) && u.password === pass);

        if (match) {
          setCurrentUser(match);
          closeAuthModal();
          closeWelcomeGateway();
          if (typeof showToast === 'function') {
            showToast(`✅ Đăng nhập thành công! Chào mừng ${match.name} trở lại GMAK Store!`, 'success');
          }
          if (typeof window.enterStoreWithWarp === 'function') {
            window.enterStoreWithWarp('index.html');
          } else if (window.location.pathname.toLowerCase().includes('welcome.html')) {
            window.location.href = 'index.html';
          }
        } else {
          if (typeof showToast === 'function') {
            showToast('⚠️ Sai email hoặc mật khẩu! Bạn có thể bấm "Điền nhanh" để dùng tài khoản mẫu.', 'error');
          } else {
            alert('Sai email hoặc mật khẩu!');
          }
        }
      });
    }

    // Handle Register Submit
    if (formRegister) {
      formRegister.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const pass = document.getElementById('regPassword').value.trim();

        const users = getStoredUsers();
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
          if (typeof showToast === 'function') {
            showToast('⚠️ Email này đã được đăng ký tài khoản!', 'error');
          } else {
            alert('Email này đã được đăng ký!');
          }
          return;
        }

        const newUser = {
          email: email,
          username: email.split('@')[0],
          password: pass,
          name: name,
          role: 'Thành viên mới',
          avatar: '🎮'
        };

        users.push(newUser);
        saveStoredUsers(users);
        setCurrentUser(newUser);
        closeAuthModal();
        closeWelcomeGateway();

        if (typeof showToast === 'function') {
          showToast(`🎉 Đăng ký thành công! Chào mừng thành viên mới: ${name}!`, 'success');
        }
        if (typeof window.enterStoreWithWarp === 'function') {
          window.enterStoreWithWarp('index.html');
        } else if (window.location.pathname.toLowerCase().includes('welcome.html')) {
          window.location.href = 'index.html';
        }
      });
    }
  }

  function openAuthModal(tab = 'login') {
    let overlay = document.getElementById('authModalOverlay');
    if (!overlay) {
      initAuthModal();
      overlay = document.getElementById('authModalOverlay');
    }

    if (overlay) {
      overlay.classList.add('open');
      const tabLogin = document.getElementById('tabBtnLogin');
      const tabRegister = document.getElementById('tabBtnRegister');
      const formLogin = document.getElementById('formLogin');
      const formRegister = document.getElementById('formRegister');

      if (tab === 'register' && tabRegister && formRegister) {
        tabRegister.click();
      } else if (tabLogin && formLogin) {
        tabLogin.click();
      }
    }
  }

  function closeAuthModal() {
    const overlay = document.getElementById('authModalOverlay');
    if (overlay) {
      overlay.classList.remove('open');
    }
  }

  /* ==========================================================================
     5. TỰ ĐỘNG KHỞI TẠO TOÀN CỤC
     ========================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    // 1. Cập nhật UI Header User (Đăng nhập / User info)
    renderHeaderUserUI();

    // 2. Khởi tạo Auth Modal
    initAuthModal();

    // 3. Khởi tạo Welcome Gateway
    initWelcomeGateway();
  });

  // Expose global methods
  window.openWelcomeGateway = openWelcomeGateway;
  window.closeWelcomeGateway = closeWelcomeGateway;
  window.openAuthModal = openAuthModal;
  window.closeAuthModal = closeAuthModal;
  window.handleLogout = handleLogout;
  window.getCurrentUser = getCurrentUser;

})();
