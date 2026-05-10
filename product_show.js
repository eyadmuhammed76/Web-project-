// ===== PRODUCT DETAIL PAGE =====
async function renderProductDetail(id) {
  const main = $('#mainContent');
  main.innerHTML = `
    <div class="product-detail-wrap">
      <span class="back-btn" onclick="history.back()"><i class="fas fa-arrow-left"></i> Back</span>
      <div style="text-align:center;padding:3rem">${skeletonCards(1)}</div>
    </div>`;

  await fetchProducts();
  const p = state.products.find(x => x.id == id) || await apiFetch(`${API}/products/${id}`);

  if (!p) {
    main.innerHTML = `
      <div style="text-align:center;padding:4rem;color:var(--text2)">
        <i class="fas fa-circle-exclamation" style="font-size:2rem;display:block;margin-bottom:1rem"></i>
        Product not found
      </div>`;
    return;
  }

  const related = state.products.filter(x => x.category === p.category && x.id != p.id).slice(0, 4);

  main.innerHTML = `
    <div class="product-detail-wrap">
      <span class="back-btn" onclick="history.back()"><i class="fas fa-arrow-left"></i> Back to Shop</span>
      <div class="product-detail-grid">
        <div class="product-detail-img-wrap">
          <img class="product-detail-img" src="${p.image}" alt="${p.title}" />
        </div>
        <div class="product-detail-info">
          <div class="product-detail-category">${catIcon(p.category)} ${capFirst(p.category)}</div>
          <h1 class="product-detail-title">${p.title}</h1>
          <div class="product-detail-rating">
            ${starsHTML(p.rating.rate)}
            <span style="font-size:0.85rem;color:var(--text2)">${p.rating.rate} (${p.rating.count} reviews)</span>
          </div>
          <div class="product-detail-price">${formatPrice(p.price)}</div>
          <p class="product-detail-desc">${p.description}</p>
          <div class="qty-selector">
            <div class="qty-label">Quantity</div>
            <div class="qty-controls">
              <button class="qty-btn" onclick="changeDetailQty(-1)"><i class="fas fa-minus"></i></button>
              <input class="qty-val" id="detailQty" type="number" value="1" min="1" max="99" />
              <button class="qty-btn" onclick="changeDetailQty(1)"><i class="fas fa-plus"></i></button>
            </div>
          </div>
          <div class="detail-actions">
            <button class="btn-add-cart" onclick="addToCartFromDetail(${JSON.stringify(p).replace(/"/g,'&quot;')})">
              <i class="fas fa-cart-plus"></i> Add to Cart
            </button>
            <button class="btn btn-ghost" id="detailWishBtn"
              onclick="toggleWishlistDetail(${JSON.stringify(p).replace(/"/g,'&quot;')},this)"
              title="${isWishlisted(p.id)?'Remove from Wishlist':'Save to Wishlist'}">
              <i class="fas fa-heart${isWishlisted(p.id)?'':''}" style="color:${isWishlisted(p.id)?'var(--accent)':'inherit'}"></i>
              ${isWishlisted(p.id) ? 'Wishlisted' : 'Wishlist'}
            </button>
          </div>
        </div>
      </div>
      ${related.length ? `
        <div class="section" style="padding-left:0;padding-right:0">
          <div class="section-heading"><h2>Related Products</h2></div>
          <div class="products-grid">${related.map(r => productCardHTML(r)).join('')}</div>
        </div>` : ''}
    </div>`;
}

function changeDetailQty(delta) {
  const inp = $('#detailQty');
  if (inp) inp.value = Math.max(1, parseInt(inp.value || 1) + delta);
}

function addToCartFromDetail(product) {
  addToCart(product, parseInt($('#detailQty')?.value || 1));
}

function toggleWishlistDetail(product, btn) {
  toggleWishlist(product, null);
  const isNow = isWishlisted(product.id);
  btn.innerHTML = `<i class="fas fa-heart" style="color:${isNow?'var(--accent)':'inherit'}"></i> ${isNow?'Wishlisted':'Wishlist'}`;
  btn.title = isNow ? 'Remove from Wishlist' : 'Save to Wishlist';
  if (isNow) btn.classList.add('wishlisted'); else btn.classList.remove('wishlisted');
}
