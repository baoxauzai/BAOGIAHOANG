/**
 * GMAK GAMING GEAR - RENDER ENGINE
 * Phụ trách render giao diện HTML động từ mảng dữ liệu (Prompt 2 & Y1.2)
 * Thiết kế giao diện thân thiện, hiện đại, chuẩn UI/UX thương mại điện tử chuyên nghiệp (không AI hóa)
 */

// Hàm tạo HTML hiển thị ngôi sao đánh giá
function renderStarsHtml(rating) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  let starsHtml = '';

  for (let i = 0; i < fullStars; i++) {
    starsHtml += '★';
  }
  if (hasHalfStar) {
    starsHtml += '★';
  }
  const emptyStars = 5 - Math.ceil(rating);
  for (let i = 0; i < emptyStars; i++) {
    starsHtml += '☆';
  }

  return starsHtml;
}

// Hàm phân tách và render thông số sơ lược thành từng chip tag riêng biệt, thân thiện, dễ đọc
function renderProductSpecsChips(shortSpec) {
  if (!shortSpec) return '';
  const specs = shortSpec.split('•').map(s => s.trim()).filter(Boolean);
  return specs.map(spec => `<span class="spec-chip">${spec}</span>`).join('');
}

// Hàm render một card sản phẩm hoàn chỉnh
function createProductCardHtml(product) {
  // Xác định badge theo nhóm chuẩn e-commerce
  let badgeHtml = '';
  if (product.group === 'moi') {
    badgeHtml = '<span class="card-badge badge-new">Mới ra mắt</span>';
  } else if (product.group === 'hot') {
    badgeHtml = '<span class="card-badge badge-hot"><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg> Bán chạy</span>';
  } else if (product.group === 'khuyenmai') {
    badgeHtml = `<span class="card-badge badge-sale">Giảm ${product.discount || 25}%</span>`;
  }

  // Label danh mục thân thiện
  const catLabel = product.category === 'keyboard' ? 'Bàn phím cơ' : 'Chuột gaming';

  return `
    <article class="product-card" data-id="${product.id}" data-category="${product.category}">
      <div class="card-img-wrap">
        ${badgeHtml}
        <a href="product-detail.html?id=${product.id}" class="card-img-link" title="Xem chi tiết ${product.name}">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </a>
        <div class="card-actions">
          <button class="btn-icon-action" type="button" title="Xem nhanh sản phẩm" onclick="openQuickView('${product.id}')" aria-label="Xem nhanh">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
          </button>
          <button class="btn-icon-action" type="button" title="So sánh tính năng" onclick="toggleCompareProduct('${product.id}')" aria-label="So sánh">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="20" x2="18" y2="10"></line>
              <line x1="12" y1="20" x2="12" y2="4"></line>
              <line x1="6" y1="20" x2="6" y2="14"></line>
            </svg>
          </button>
          <a href="product-detail.html?id=${product.id}" class="btn-icon-action" title="Xem trang chi tiết" aria-label="Chi tiết">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
              <polyline points="15 3 21 3 21 9"></polyline>
              <line x1="10" y1="14" x2="21" y2="3"></line>
            </svg>
          </a>
        </div>
      </div>

      <div class="card-body">
        <div class="card-category">${catLabel}</div>
        <h3 class="card-title">
          <a href="product-detail.html?id=${product.id}">${product.name}</a>
        </h3>

        <!-- Khối thông tin sơ lược dạng chip nổi bật, rõ ràng, không AI hóa -->
        <div class="card-specs">
          ${renderProductSpecsChips(product.shortSpec)}
        </div>

        <div class="card-rating">
          <span class="stars">${renderStarsHtml(product.rating)}</span>
          <span class="rating-val">${product.rating}</span>
          <span class="rating-num">(${product.reviewsCount} đánh giá)</span>
        </div>

        <div class="card-price-box">
          <div class="price-values">
            <span class="current-price">${formatPrice(product.price)}</span>
            ${product.originalPrice ? `<span class="original-price">${formatPrice(product.originalPrice)}</span>` : ''}
          </div>
          <button class="card-cart-btn" type="button" title="Thêm vào giỏ hàng" onclick="handleAddToCart('${product.id}', 1)" aria-label="Thêm vào giỏ hàng">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

// Hàm render danh sách sản phẩm vào một container bất kỳ
function renderProducts(containerId, productList) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!productList || productList.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
        <p style="font-size: 1.2rem; font-family: var(--font-heading); margin-bottom: 8px;">Không tìm thấy sản phẩm phù hợp</p>
        <p>Vui lòng thử lại với từ khoá hoặc tiêu chí lọc khác.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = productList.map(p => createProductCardHtml(p)).join('');
}
