// ===== WISHLIST PAGE =====
function renderWishlist() {
  const main = $('#mainContent');

  if (!state.wishlist.length) {
    main.innerHTML = `
      <div class="wishlist-wrap">
        <div class="wishlist-page-header">
          <div>
            <div class="page-title"><i class="fas fa-heart" style="color:var(--accent)"></i> My Wishlist</div>
            <div class="page-subtitle">Your saved items will appear here.</div>
          </div>
        </div>
        <div class="cart-empty">
          <div class="empty-icon"><i class="far fa-heart"></i></div>
          <div class="empty-title">Your wishlist is empty</div>
          <div class="empty-desc">Hit the <i class="fas fa-heart" style="color:var(--accent)"></i> icon on any product to save it here for later.</div>
          <div style="display:flex;gap:0.75rem;justify-content:center;flex-wrap:wrap;margin-top:1.5rem">
            <button class="btn btn-primary" onclick="navigate('shop')"><i class="fas fa-store"></i> Browse Shop</button>
            <button class="btn btn-ghost" onclick="navigate('deals')"><i class="fas fa-bolt"></i> Flash Deals</button>
          </div>
        </div>
      </div>`;
    return;
  }

  main.innerHTML = `
    <div class="wishlist-wrap">
      <div class="wishlist-page-header">
        <div>
          <div class="page-title"><i class="fas fa-heart" style="color:var(--accent)"></i> My Wishlist</div>
          <div class="page-subtitle">${state.wishlist.length} item${state.wishlist.length !== 1 ? 's' : ''} saved</div>
        </div>
        <div style="display:flex;gap:0.75rem;align-items:center;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" onclick="addAllToCart()">
            <i class="fas fa-cart-plus"></i> Add All to Cart
          </button>
          <button class="btn btn-ghost btn-sm" onclick="clearWishlist()">
            <i class="fas fa-trash"></i> Clear All
          </button>
        </div>
      </div>
      <div class="products-grid" id="wishlistGrid">
        ${state.wishlist.map(p => wishlistCardHTML(p)).join('')}
      </div>
    </div>`;
}

function wishlistCardHTML(p) {
  const safeP = JSON.stringify(p).replace(/"/g, '&quot;');
  return `
    <div class="product-card wishlist-item-card" id="wcard-${p.id}">
      <button class="btn-wishlist active" title="Remove from Wishlist"
        onclick="event.stopPropagation();removeFromWishlistUI(${p.id})">
        <i class="fas fa-heart"></i>
      </button>
      <div class="product-img-wrap" onclick="navigate('product','${p.id}')">
        <img class="product-img" src="${p.image}" alt="${p.title}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-title" onclick="navigate('product','${p.id}')" style="cursor:pointer">
          ${p.title.length > 50 ? p.title.substring(0, 50) + '…' : p.title}
        </div>
        <div class="product-rating">
          ${starsHTML(p.rating.rate)}
          <span class="rating-count">(${p.rating.count})</span>
        </div>
        <div class="price-wrap" style="margin-bottom:0.85rem">
          <span class="price">${formatPrice(p.price)}</span>
        </div>
        <button class="btn btn-primary btn-sm" style="width:100%;justify-content:center"
          onclick="event.stopPropagation();moveToCart(${safeP})">
          <i class="fas fa-cart-plus"></i> Move to Cart
        </button>
      </div>
    </div>`;
}

function removeFromWishlistUI(id) {
  const idx = state.wishlist.findIndex(i => i.id === id);
  if (idx < 0) return;
  state.wishlist.splice(idx, 1);
  saveWishlist();
  // animate card out
  const card = $(`#wcard-${id}`);
  if (card) {
    card.style.transition = 'opacity 0.25s, transform 0.25s';
    card.style.opacity = '0';
    card.style.transform = 'scale(0.9)';
    setTimeout(() => renderWishlist(), 260);
  } else {
    renderWishlist();
  }
  showToast('Removed from wishlist', 'info');
}

function moveToCart(product) {
  addToCart(product);
  removeFromWishlistUI(product.id);
}

function addAllToCart() {
  if (!state.wishlist.length) return;
  const count = state.wishlist.length;
  state.wishlist.forEach(p => {
    const existing = state.cart.find(i => i.id === p.id);
    if (existing) existing.qty += 1;
    else state.cart.push({ ...p, qty: 1 });
  });
  saveCart();
  state.wishlist = [];
  saveWishlist();
  showToast(`${count} item${count !== 1 ? 's' : ''} moved to cart!`);
  renderWishlist();
}

function clearWishlist() {
  showConfirm('Clear Wishlist', 'Remove all saved items from your wishlist?', () => {
    state.wishlist = [];
    saveWishlist();
    renderWishlist();
    showToast('Wishlist cleared', 'info');
  });
}
