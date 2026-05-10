// ===== CHECKOUT =====
function checkout() {
  if (!isLoggedIn()) { showToast('Please log in to checkout', 'warning'); navigate('login'); return; }

  const sub   = cartSubtotal();
  const tax   = sub * 0.1;
  const order = {
    id:        `#CM-${Math.floor(Math.random()*9000+1000)}`,
    date:      new Date().toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'}),
    items:     [...state.cart],
    itemCount: state.cart.reduce((s,i) => s+i.qty, 0),
    subtotal:  sub,
    tax,
    total:     sub + tax,
    status:    'Pending',
    customer:  state.session?.user?.username || 'Guest',
  };

  state.orders.push(order);
  localStorage.setItem('cm_orders', JSON.stringify(state.orders));
  state.cart = [];
  saveCart();
  updateCartBadge();
  showReceiptModal(order);
}

// ===== RECEIPT MODAL =====
function showReceiptModal(order) {
  openModal(`
    <div class="receipt-modal">
      <div class="receipt-header">
        <div class="receipt-brand">CYBERMART</div>
        <div style="font-size:0.8rem;color:var(--text3);margin-top:0.25rem">Order Receipt</div>
        <div style="font-size:0.9rem;font-weight:700;margin-top:0.5rem;color:var(--success)">
          <i class="fas fa-circle-check"></i> Order Placed Successfully!
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:1rem;font-size:0.82rem;color:var(--text2)">
        <span><strong>Order ID:</strong> ${order.id}</span>
        <span><strong>Date:</strong> ${order.date}</span>
      </div>
      <table class="receipt-table">
        <thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead>
        <tbody>
          ${order.items.map(i=>`<tr>
            <td>${i.title.substring(0,32)}…</td>
            <td>${i.qty}</td>
            <td>${formatPrice(i.price*i.qty)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
      <div style="text-align:right;font-size:0.82rem;color:var(--text2);margin-top:0.75rem">
        <div>Subtotal: ${formatPrice(order.subtotal)}</div>
        <div>Tax: ${formatPrice(order.tax)}</div>
        <div class="receipt-total" style="margin-top:0.5rem;color:var(--accent)">Total: ${formatPrice(order.total)}</div>
      </div>
      <div style="display:flex;gap:1rem;margin-top:1.5rem">
        <button class="btn btn-primary" onclick="window.print()">
          <i class="fas fa-print"></i> Print Receipt
        </button>
        <button class="btn btn-ghost" onclick="closeModal();navigate('shop')">
          <i class="fas fa-store"></i> Continue Shopping
        </button>
      </div>
    </div>`);
}

// ===== ORDERS PAGE (standalone) =====
function renderOrdersPage() {
  if (!isLoggedIn()) { navigate('login'); return; }

  const username   = state.session?.user?.username || '';
  const userOrders = [...state.orders].filter(o => o.customer === username).reverse();

  const statusCls = { Pending:'warning', Shipped:'info', Delivered:'success', Cancelled:'danger' };

  $('#mainContent').innerHTML = `
    <div class="cart-wrap">
      <div class="page-header">
        <div class="page-title"><i class="fas fa-bag-shopping" style="color:var(--accent)"></i> My Orders</div>
        <div class="page-subtitle">${userOrders.length} order${userOrders.length!==1?'s':''} placed</div>
      </div>
      ${userOrders.length ? `
        <div class="orders-list">
          ${userOrders.map(o => `
            <div class="order-card">
              <div class="order-card-head">
                <div>
                  <div class="order-card-id">${o.id}</div>
                  <div class="order-card-date"><i class="fas fa-calendar-days"></i> ${o.date}</div>
                </div>
                <span class="badge badge-${statusCls[o.status]||'info'}">${o.status}</span>
              </div>
              <div class="order-card-items">
                ${o.items.slice(0,3).map(i=>`
                  <div class="order-card-item">
                    <img src="${i.image}" alt="${i.title}" />
                    <span>${i.title.substring(0,40)}${i.title.length>40?'…':''}</span>
                    <span class="order-item-qty">×${i.qty}</span>
                    <span class="order-item-price">${formatPrice(i.price*i.qty)}</span>
                  </div>`).join('')}
                ${o.items.length>3?`<div style="font-size:0.78rem;color:var(--text3);padding:0.25rem 0">+${o.items.length-3} more item(s)</div>`:''}
              </div>
              <div class="order-card-foot">
                <span style="font-size:0.82rem;color:var(--text2)">${o.itemCount} item${o.itemCount!==1?'s':''}</span>
                <span class="order-card-total">Total: <strong>${formatPrice(o.total)}</strong></span>
              </div>
            </div>`).join('')}
        </div>` : `
        <div class="cart-empty">
          <div class="empty-icon"><i class="fas fa-bag-shopping"></i></div>
          <div class="empty-title">No orders yet</div>
          <div class="empty-desc">Your completed orders will appear here.</div>
          <button class="btn btn-primary" onclick="navigate('shop')">
            <i class="fas fa-store"></i> Start Shopping
          </button>
        </div>`}
    </div>`;
}

// ===== ORDER ROW HELPER (used by profile.js) =====
function accountOrderRow(o) {
  const cls = { Pending:'warning', Shipped:'info', Delivered:'success', Cancelled:'danger' };
  return `
    <div class="account-order-row">
      <div class="account-order-id">${o.id}</div>
      <div class="account-order-date"><i class="fas fa-calendar-days"></i> ${o.date}</div>
      <div class="account-order-items"><i class="fas fa-box"></i> ${o.itemCount} item${o.itemCount!==1?'s':''}</div>
      <div class="account-order-total" style="font-weight:700;color:var(--accent)">${formatPrice(o.total)}</div>
      <span class="badge badge-${cls[o.status]||'info'}">${o.status}</span>
    </div>`;
}
