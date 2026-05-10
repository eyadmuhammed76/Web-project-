// ===== CART PAGE =====
function renderCartPage() {
  const main = $('#mainContent');

  if (!state.cart.length) {
    main.innerHTML = `
      <div class="cart-wrap">
        <div class="cart-empty">
          <div class="empty-icon"><i class="fas fa-cart-shopping"></i></div>
          <div class="empty-title">Your cart is empty</div>
          <div class="empty-desc">Looks like you haven't added anything yet.</div>
          <button class="btn btn-primary" onclick="navigate('shop')">
            <i class="fas fa-store"></i> Start Shopping
          </button>
        </div>
      </div>`;
    return;
  }

  const sub   = cartSubtotal();
  const tax   = sub * 0.1;
  const total = sub + tax;

  main.innerHTML = `
    <div class="cart-wrap">
      <div class="page-header">
        <div class="page-title">Your Cart</div>
        <div class="page-subtitle">${state.cart.reduce((s,i)=>s+i.qty,0)} items</div>
      </div>
      <div class="cart-grid">
        <div class="cart-items">
          ${state.cart.map(item => `
            <div class="cart-item">
              <img class="cart-item-img" src="${item.image}" alt="${item.title}" />
              <div class="cart-item-info">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-cat">${item.category}</div>
                <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
              </div>
              <div class="cart-item-actions">
                <div class="cart-qty-controls">
                  <button class="cqb" onclick="updateCartQty(${item.id},-1)"><i class="fas fa-minus"></i></button>
                  <input class="cqv" type="number" value="${item.qty}" min="1"
                    onchange="setCartQty(${item.id},this.value)" />
                  <button class="cqb" onclick="updateCartQty(${item.id},1)"><i class="fas fa-plus"></i></button>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${item.id});renderCartPage()" title="Remove">
                  <i class="fas fa-trash-can"></i>
                </button>
              </div>
            </div>`).join('')}
        </div>
        <div class="cart-summary">
          <h3>Order Summary</h3>
          <div class="summary-row"><span>Subtotal</span><span>${formatPrice(sub)}</span></div>
          <div class="summary-row"><span>Tax (10%)</span><span>${formatPrice(tax)}</span></div>
          <div class="summary-row">
            <span class="summary-total">Total</span>
            <span class="summary-total-val summary-total">${formatPrice(total)}</span>
          </div>
          <button class="checkout-btn" onclick="checkout()">
            <i class="fas fa-lock"></i> Checkout
          </button>
          <button class="btn btn-ghost" style="width:100%;margin-top:0.75rem;justify-content:center"
            onclick="navigate('shop')">
            <i class="fas fa-arrow-left"></i> Continue Shopping
          </button>
        </div>
      </div>
    </div>`;
}
