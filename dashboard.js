// ===== DASHBOARD CONFIG & STATE =====
const API = 'https://fakestoreapi.com';

const state = {
  products:    [],
  categories:  [],
  users:       [],
  orders:      JSON.parse(localStorage.getItem('cm_orders')   || '[]'),
  session:     JSON.parse(localStorage.getItem('cm_session')  || 'null'),
  settings:    JSON.parse(localStorage.getItem('cm_settings') || '{"currency":"$","theme":"dark"}'),
  adminPage:   'dashboard',
  invPage: 1, invSearch: '', invFilter: 'all',
  usersPage: 1, usersSearch: '',
  ordersPage: 1,
};

// ===== UTILS =====
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const currSym   = () => state.settings.currency || '$';
function formatPrice(n) { return `${currSym()}${parseFloat(n).toFixed(2)}`; }
function capFirst(str)  { return str ? str.charAt(0).toUpperCase() + str.slice(1) : ''; }
function saveSettings() { localStorage.setItem('cm_settings', JSON.stringify(state.settings)); }

function catIcon(cat) {
  const m = { 'electronics':'<i class="fas fa-laptop"></i>', 'jewelery':'<i class="fas fa-gem"></i>',
    "men's clothing":'<i class="fas fa-shirt"></i>', "women's clothing":'<i class="fas fa-person-dress"></i>' };
  return m[cat] || '<i class="fas fa-tag"></i>';
}
function starsHTML(rating) {
  const full = Math.floor(rating), half = rating - full >= 0.5;
  return `<span class="stars">${Array.from({length:5},(_,i) => {
    if (i < full)           return '<i class="fas fa-star filled"></i>';
    if (i === full && half) return '<i class="fas fa-star-half-stroke half"></i>';
    return '<i class="far fa-star empty"></i>';
  }).join('')}</span>`;
}

// ===== TOAST =====
function showToast(msg, type = 'success') {
  const icons = { success:'<i class="fas fa-circle-check"></i>', error:'<i class="fas fa-circle-xmark"></i>',
    info:'<i class="fas fa-circle-info"></i>', warning:'<i class="fas fa-triangle-exclamation"></i>' };
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-text">${msg}</span>`;
  $('#toastContainer').appendChild(t);
  setTimeout(() => { t.style.animation = 'fadeOut 0.3s forwards'; setTimeout(() => t.remove(), 300); }, 3200);
}

// ===== CONFIRM =====
function showConfirm(title, msg, cb) {
  $('#confirmTitle').textContent = title;
  $('#confirmMsg').textContent   = msg;
  $('#confirmOverlay').classList.add('open');
  $('#confirmYes').onclick = () => { closeConfirm(); cb(); };
}
function closeConfirm() { $('#confirmOverlay').classList.remove('open'); }

// ===== MODAL =====
function openModal(html, maxWidth = '540px') {
  $('#modalBody').innerHTML    = html;
  $('#modal').style.maxWidth   = maxWidth;
  $('#modalOverlay').classList.add('open');
  document.addEventListener('keydown', handleEsc);
}
function closeModal(e) {
  if (e && e.target !== $('#modalOverlay')) return;
  $('#modalOverlay').classList.remove('open');
  document.removeEventListener('keydown', handleEsc);
}
function handleEsc(e) { if (e.key === 'Escape') closeModal(); }

// ===== THEME =====
function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  state.settings.theme = next;
  saveSettings();
  syncThemeIcon(next);
}
function syncThemeIcon(theme) {
  $$('#adminThemeBtn i').forEach(i => { i.className = `fas ${theme === 'light' ? 'fa-sun' : 'fa-moon'}`; });
}
function applyTheme() {
  const t = state.settings.theme || 'dark';
  document.documentElement.setAttribute('data-theme', t);
  syncThemeIcon(t);
}

// ===== AUTH =====
function isLoggedIn() { return !!state.session?.token; }
function isAdmin()    { return state.session?.isAdmin === true; }
function saveSession(data) { state.session = data; localStorage.setItem('cm_session', JSON.stringify(data)); }

function logout() {
  localStorage.removeItem('cm_session');
  state.session = null;
  showToast('Logged out successfully');
  setTimeout(() => window.location.href = 'index.html', 800);
}
function goToStore() { window.location.href = 'index.html'; }

// ===== DASHBOARD LOGIN =====
function renderDashboardLogin() {
  const layout = document.querySelector('.admin-layout');
  if (layout) layout.style.display = 'none';

  setTimeout(() => {
    const ls = $('#loadingScreen');
    if (ls) { ls.style.opacity = '0'; setTimeout(() => ls.remove(), 400); }
  }, 300);

  const screen = document.createElement('div');
  screen.id        = 'dashLoginScreen';
  screen.className = 'dash-login-screen';
  screen.innerHTML = `
    <div class="dash-login-card">
      <div class="dash-login-logo">CYBERMART</div>
      <div class="dash-login-title">Admin Dashboard</div>
      <div class="dash-login-sub">Restricted area — authorized personnel only</div>
      <div class="dash-login-hint">
        <i class="fas fa-shield-halved"></i>
        Only admins can access this panel. Regular accounts will be rejected.
      </div>
      <div class="form-group">
        <label class="form-label">Admin Username</label>
        <input type="text" class="form-control" id="dashUser" placeholder="Enter admin username" value="mor_2314" autocomplete="username" />
      </div>
      <div class="form-group" style="margin-top:1rem">
        <label class="form-label">Password</label>
        <div class="input-group">
          <input type="password" class="form-control" id="dashPass" placeholder="Enter password" value="83r5^_" autocomplete="current-password" />
          <button class="input-group-btn" onclick="toggleDashPassVis()" title="Show/Hide">
            <i class="fas fa-eye" id="dashPassIcon"></i>
          </button>
        </div>
      </div>
      <button class="btn btn-primary" style="width:100%;justify-content:center;padding:0.9rem;margin-top:1.25rem"
        id="dashLoginBtn" onclick="doAdminLogin()">
        <i class="fas fa-shield-halved"></i> Access Dashboard
      </button>
      <button class="btn btn-ghost" style="width:100%;justify-content:center;margin-top:0.75rem"
        onclick="window.location.href='index.html'">
        <i class="fas fa-store"></i> Back to Store
      </button>
    </div>`;
  document.body.appendChild(screen);
  screen.addEventListener('keydown', e => { if (e.key === 'Enter') doAdminLogin(); });
}

function toggleDashPassVis() {
  const inp  = $('#dashPass');
  const icon = $('#dashPassIcon');
  if (!inp) return;
  const isPass = inp.type === 'password';
  inp.type      = isPass ? 'text' : 'password';
  icon.className = isPass ? 'fas fa-eye-slash' : 'fas fa-eye';
}

async function doAdminLogin() {
  const user = $('#dashUser')?.value.trim();
  const pass = $('#dashPass')?.value.trim();
  if (!user || !pass) { showToast('Please fill in all fields', 'warning'); return; }

  const btn = $('#dashLoginBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying…';
  btn.disabled  = true;

  const data = await apiFetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: user, password: pass }),
  });

  btn.innerHTML = '<i class="fas fa-shield-halved"></i> Access Dashboard';
  btn.disabled  = false;

  if (!data?.token) {
    showToast('Invalid credentials', 'error');
    return;
  }
  if (user !== 'mor_2314') {
    showToast('Access denied — admin accounts only', 'error');
    return;
  }

  saveSession({ token: data.token, user: { username: user }, isAdmin: true });
  showToast('Welcome, Admin!');
  setTimeout(() => window.location.reload(), 700);
}

// ===== API =====
async function apiFetch(url, opts = {}) {
  try { const r = await fetch(url, opts); return await r.json(); }
  catch(e) { console.error('API:', e); return null; }
}
async function fetchProducts() {
  if (state.products.length) return state.products;
  const d = await apiFetch(`${API}/products`);
  state.products = d || []; return state.products;
}
async function fetchCategories() {
  if (state.categories.length) return state.categories;
  const d = await apiFetch(`${API}/products/categories`);
  state.categories = d || []; return state.categories;
}
async function fetchUsers() {
  if (state.users.length) return state.users;
  const d = await apiFetch(`${API}/users`);
  state.users = d || []; return state.users;
}

// ===== SIDEBAR =====
function toggleSidebar() { $('#sidebar').classList.toggle('collapsed'); }
function toggleMobileSidebar() {
  $('#sidebar').classList.toggle('mobile-open');
  $('#sidebarOverlay').classList.toggle('open');
}
function closeMobileSidebar() {
  $('#sidebar').classList.remove('mobile-open');
  $('#sidebarOverlay').classList.remove('open');
}

// ===== NAVIGATION =====
function adminNavigate(page) {
  state.adminPage = page;
  $$('.sidebar-link').forEach(l => l.classList.toggle('active', l.dataset.page === page));
  window.location.hash = page;
  renderPage(page);
  closeMobileSidebar();
}

function handleGlobalSearch(val) {
  if (!val.trim()) return;
  // Quick jump to inventory search
  adminNavigate('inventory');
  setTimeout(() => {
    state.invSearch = val;
    const inp = $('#invSearchInp');
    if (inp) inp.value = val;
    renderInvTable();
  }, 200);
}

function renderPage(page) {
  $('#adminContent').innerHTML = `<div style="text-align:center;padding:4rem;color:var(--text3)"><i class="fas fa-spinner fa-spin" style="font-size:1.5rem"></i></div>`;
  switch(page) {
    case 'dashboard': renderOverview();   break;
    case 'orders':    renderOrders();     break;
    case 'inventory': renderInventory();  break;
    case 'customers': renderCustomers();    break;
    case 'analytics': renderAnalytics();   break;
    case 'settings':  renderSettings();    break;
    case 'profile':   renderAdminProfile(); break;
    default:          renderOverview();
  }
}

// ===== PAGINATION =====
function paginationHTML(current, total, fn, totalItems, from, to) {
  if (total <= 1) return '';
  const p = [];
  p.push(`<span class="page-info">Showing ${from}–${to} of ${totalItems}</span>`);
  p.push(`<button class="page-btn" onclick="${fn}(${current-1})" ${current<=1?'disabled':''}><i class="fas fa-chevron-left"></i></button>`);
  let s = Math.max(1, current-2), e = Math.min(total, s+4);
  if (e-s < 4) s = Math.max(1, e-4);
  if (s > 1) { p.push(`<button class="page-btn" onclick="${fn}(1)">1</button>`); if (s>2) p.push(`<span style="color:var(--text3);padding:0 4px">…</span>`); }
  for (let i=s; i<=e; i++) p.push(`<button class="page-btn${i===current?' active':''}" onclick="${fn}(${i})">${i}</button>`);
  if (e < total) { if (e<total-1) p.push(`<span style="color:var(--text3);padding:0 4px">…</span>`); p.push(`<button class="page-btn" onclick="${fn}(${total})">${total}</button>`); }
  p.push(`<button class="page-btn" onclick="${fn}(${current+1})" ${current>=total?'disabled':''}><i class="fas fa-chevron-right"></i></button>`);
  return `<div class="pagination">${p.join('')}</div>`;
}

// ===== OVERVIEW =====
async function renderOverview() {
  await fetchProducts();
  const totalRev    = state.orders.reduce((s,o) => s+o.total, 0);
  const recentOrders = [...state.orders].reverse().slice(0, 5);

  $('#adminContent').innerHTML = `
    <div class="page-header">
      <div class="page-title">Dashboard Overview</div>
      <div class="page-subtitle">Welcome back! Here's what's happening today.</div>
    </div>
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Total Products</div>
        <div class="stat-row">
          <div class="stat-value">${state.products.length || 20}</div>
          <div class="stat-icon" style="color:#60a5fa"><i class="fas fa-box-archive"></i></div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Orders</div>
        <div class="stat-row">
          <div class="stat-value">${state.orders.length || 145}</div>
          <div class="stat-icon" style="color:var(--accent)"><i class="fas fa-cart-shopping"></i></div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Revenue</div>
        <div class="stat-row">
          <div class="stat-value">${formatPrice(totalRev || 12450)}</div>
          <div class="stat-icon" style="color:var(--success)"><i class="fas fa-dollar-sign"></i></div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Total Users</div>
        <div class="stat-row">
          <div class="stat-value">${state.users.length || 10}</div>
          <div class="stat-icon" style="color:#a855f7"><i class="fas fa-users"></i></div>
        </div>
      </div>
    </div>

    <div class="dash-grid">
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-title">Orders by Category</div>
          <button class="chart-menu"><i class="fas fa-ellipsis"></i></button>
        </div>
        <canvas id="ordersChart" height="220"></canvas>
      </div>
      <div class="best-seller-card" id="bestSellerCard">
        <div style="text-align:center;color:var(--text3)"><i class="fas fa-spinner fa-spin"></i></div>
      </div>
    </div>

    <div class="table-card" style="margin-top:1.5rem">
      <div class="table-inner-header">
        <div style="font-weight:700;font-size:1rem">Recent Orders</div>
        <a class="btn btn-ghost btn-sm" onclick="adminNavigate('orders')" style="color:var(--accent)">
          View All <i class="fas fa-arrow-right"></i>
        </a>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>Order ID</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th>
          </tr></thead>
          <tbody>
            ${recentOrders.length
              ? recentOrders.map(o => orderRowHTML(o)).join('')
              : `<tr><td colspan="6" style="text-align:center;padding:2.5rem;color:var(--text3)">
                   <i class="fas fa-box-open" style="font-size:1.5rem;display:block;margin-bottom:0.5rem"></i>
                   No orders yet — <a onclick="goToStore()" style="color:var(--accent);cursor:pointer">visit the store</a>
                 </td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;

  drawOrdersChart();
  renderBestSeller();
}

function orderRowHTML(o) {
  const cls = { Pending:'warning', Shipped:'info', Delivered:'success', Cancelled:'danger' };
  return `<tr>
    <td style="color:var(--accent);font-weight:600">${o.id}</td>
    <td><div style="display:flex;align-items:center;gap:0.5rem">
      <div class="avatar" style="width:28px;height:28px;font-size:0.65rem">${(o.customer||'?')[0].toUpperCase()}</div>
      ${capFirst(o.customer||'Guest')}
    </div></td>
    <td>${o.date}</td>
    <td style="font-weight:600">${formatPrice(o.total)}</td>
    <td><span class="badge badge-${cls[o.status]||'info'}">${o.status}</span></td>
    <td><button class="btn btn-icon btn-ghost btn-sm" title="View"><i class="fas fa-eye"></i></button></td>
  </tr>`;
}

// ===== CHARTS =====
function drawOrdersChart() {
  const canvas = $('#ordersChart'); if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width  = canvas.parentElement.clientWidth - 48;
  canvas.height = 220;
  const cats    = ['Tech','Fashion','Home','Toys','Other'];
  const vals    = [42,28,18,12,8];
  const max     = Math.max(...vals);
  const barW    = (canvas.width - 80) / cats.length;
  const gap     = barW * 0.3;
  const barA    = barW - gap;
  const chartH  = canvas.height - 60;
  const colors  = ['#e94560','#0f3460','#60a5fa','#a855f7','#00d4aa'];
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i=0; i<=4; i++) {
    const y = 20 + chartH*i/4;
    ctx.strokeStyle='rgba(42,58,92,0.5)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(40,y); ctx.lineTo(canvas.width-10,y); ctx.stroke();
    ctx.fillStyle='rgba(107,125,179,0.7)'; ctx.font='11px Inter,sans-serif'; ctx.textAlign='right';
    ctx.fillText(Math.round(max - max*i/4), 35, y+4);
  }
  vals.forEach((v,i) => {
    const bH = (v/max)*chartH, x = 40+i*barW+gap/2, y = 20+chartH-bH;
    const gr = ctx.createLinearGradient(x,y,x,y+bH);
    gr.addColorStop(0,colors[i]); gr.addColorStop(1,colors[i]+'44');
    ctx.fillStyle=gr; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x,y,barA,bH,[4,4,0,0]); else ctx.rect(x,y,barA,bH);
    ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 12px Inter,sans-serif'; ctx.textAlign='center';
    ctx.fillText(v, x+barA/2, y-6);
    ctx.fillStyle='rgba(168,178,216,0.8)'; ctx.font='11px Inter,sans-serif';
    ctx.fillText(cats[i], x+barA/2, canvas.height-8);
  });
}

async function renderBestSeller() {
  await fetchProducts();
  const best = state.products.find(p=>p.id===3) || state.products[0];
  if (!best) return;
  $('#bestSellerCard').innerHTML = `
    <div class="best-seller-badge"><i class="fas fa-star"></i> Best Seller</div>
    <img class="best-seller-img" src="${best.image}" alt="${best.title}" />
    <div class="best-seller-title">${best.title.substring(0,42)}</div>
    <div class="best-seller-desc">${best.description.substring(0,90)}…</div>
    <div class="best-seller-price">${formatPrice(best.price)}</div>
    <button class="btn btn-ghost btn-sm" onclick="adminNavigate('analytics')">
      <i class="fas fa-chart-line"></i> View Analytics
    </button>`;
}

// ===== ORDERS =====
function renderOrders() {
  const perPage = 10;
  const all   = [...state.orders].reverse();
  const pages = Math.ceil(all.length / perPage) || 1;
  const items = all.slice((state.ordersPage-1)*perPage, state.ordersPage*perPage);

  $('#adminContent').innerHTML = `
    <div class="page-header">
      <div class="page-title">Orders Management</div>
      <div class="page-subtitle">Manage and track all customer orders</div>
    </div>
    <div class="table-card">
      <div class="table-inner-header">
        <div style="font-weight:700">All Orders (${state.orders.length})</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order ID</th><th>Customer</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            ${items.length ? items.map(o => `<tr>
              <td style="color:var(--accent);font-weight:600">${o.id}</td>
              <td><div style="display:flex;align-items:center;gap:0.5rem">
                <div class="avatar" style="width:26px;height:26px;font-size:0.6rem">${(o.customer||'?')[0].toUpperCase()}</div>
                ${capFirst(o.customer||'Guest')}
              </div></td>
              <td>${o.date}</td>
              <td>${o.itemCount} items</td>
              <td style="font-weight:600">${formatPrice(o.total)}</td>
              <td>
                <select class="status-select status-${o.status.toLowerCase()}"
                  onchange="updateOrderStatus('${o.id}',this.value,this)">
                  <option ${o.status==='Pending'   ?'selected':''}>Pending</option>
                  <option ${o.status==='Shipped'   ?'selected':''}>Shipped</option>
                  <option ${o.status==='Delivered' ?'selected':''}>Delivered</option>
                  <option ${o.status==='Cancelled' ?'selected':''}>Cancelled</option>
                </select>
              </td>
            </tr>`).join('')
            : `<tr><td colspan="6" style="text-align:center;padding:3rem;color:var(--text3)">
                 <i class="fas fa-box-open" style="font-size:2rem;display:block;margin-bottom:0.75rem"></i>
                 No orders yet
               </td></tr>`}
          </tbody>
        </table>
      </div>
      ${paginationHTML(state.ordersPage,pages,'setOrdersPage',all.length,(state.ordersPage-1)*perPage+1,Math.min(state.ordersPage*perPage,all.length))}
    </div>`;
}

function updateOrderStatus(id, status, sel) {
  const o = state.orders.find(x=>x.id===id); if (!o) return;
  o.status = status;
  localStorage.setItem('cm_orders', JSON.stringify(state.orders));
  sel.className = `status-select status-${status.toLowerCase()}`;
  showToast(`Order ${id} → ${status}`);
}
function setOrdersPage(p) { state.ordersPage = p; renderOrders(); }

// ===== INVENTORY =====
async function renderInventory() {
  await Promise.all([fetchProducts(), fetchCategories()]);
  $('#adminContent').innerHTML = `
    <div class="page-header">
      <div class="page-title">INVENTORY</div>
      <div class="page-subtitle">Manage your product catalog (${state.products.length} products)</div>
    </div>
    <div class="table-card">
      <div class="table-inner-header">
        <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap">
          <input type="text" class="table-search" id="invSearchInp" placeholder="Search products…"
            value="${state.invSearch}" oninput="updateInvSearch(this.value)" />
          <select class="sort-select" onchange="updateInvFilter(this.value)" style="width:160px">
            <option value="all" ${state.invFilter==='all'?'selected':''}>All Categories</option>
            ${state.categories.map(c=>`<option value="${c}" ${state.invFilter===c?'selected':''}>${capFirst(c)}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-primary" onclick="openAddProductModal()">
          <i class="fas fa-plus"></i> New Product
        </button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody id="invTableBody"></tbody>
        </table>
      </div>
      <div id="invPagination"></div>
    </div>`;
  renderInvTable();
}

function updateInvSearch(v) { state.invSearch = v; state.invPage = 1; renderInvTable(); }
function updateInvFilter(v) { state.invFilter = v; state.invPage = 1; renderInvTable(); }

function renderInvTable() {
  let prods = [...state.products];
  if (state.invFilter !== 'all') prods = prods.filter(p => p.category === state.invFilter);
  if (state.invSearch) prods = prods.filter(p => p.title.toLowerCase().includes(state.invSearch.toLowerCase()));
  const perPage = 8, total = prods.length;
  const pages = Math.ceil(total / perPage) || 1;
  const items = prods.slice((state.invPage-1)*perPage, state.invPage*perPage);
  const tbody = $('#invTableBody'), pag = $('#invPagination');
  if (!tbody) return;

  tbody.innerHTML = items.map(p => {
    const stock = p.rating.count % 20 === 0 ? 0 : (p.rating.count % 3 === 0 ? 3 : 42);
    const sCls  = stock===0?'badge-danger':stock<5?'badge-warning':'badge-success';
    const sLbl  = stock===0?'Out of Stock':stock<5?`Low (${stock})`:'In Stock';
    return `<tr>
      <td><div style="display:flex;align-items:center;gap:0.75rem">
        <img class="product-thumb" src="${p.image}" alt="${p.title}" />
        <div>
          <div style="font-weight:600;font-size:0.85rem;color:var(--text)">${p.title.length>42?p.title.substring(0,42)+'…':p.title}</div>
          <div style="font-size:0.7rem;color:var(--text3)">ID #${p.id}</div>
        </div>
      </div></td>
      <td><span class="badge badge-info" style="text-transform:capitalize">${p.category}</span></td>
      <td style="font-weight:700;color:var(--accent)">${formatPrice(p.price)}</td>
      <td><span class="badge ${sCls}">${sLbl}</span></td>
      <td><div style="display:flex;align-items:center;gap:0.4rem">${starsHTML(p.rating.rate)}<span style="font-size:0.72rem;color:var(--text3)">(${p.rating.count})</span></div></td>
      <td><div class="action-btns">
        <button class="btn btn-icon btn-ghost btn-sm" onclick="openEditProductModal(${p.id})" title="Edit">
          <i class="fas fa-pen-to-square"></i>
        </button>
        <button class="btn btn-icon btn-danger btn-sm" onclick="deleteProduct(${p.id},'${p.title.replace(/'/g,"\\'")}')">
          <i class="fas fa-trash-can"></i>
        </button>
      </div></td>
    </tr>`;
  }).join('') || `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--text3)">No products found</td></tr>`;

  if (pag) pag.innerHTML = paginationHTML(state.invPage,pages,'setInvPage',total,(state.invPage-1)*perPage+1,Math.min(state.invPage*perPage,total));
}
function setInvPage(p) { state.invPage = p; renderInvTable(); }

// ===== ADD / EDIT / DELETE PRODUCT =====
function openAddProductModal() {
  openModal(`
    <div class="modal-title"><i class="fas fa-plus-circle" style="color:var(--accent);margin-right:0.5rem"></i>Add New Product</div>
    <div class="form-group">
      <label class="form-label">Product Title</label>
      <input type="text" class="form-control" id="pTitle" placeholder="e.g. Quantum Processor X1" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Category</label>
        <select class="form-control" id="pCat">
          ${state.categories.map(c=>`<option value="${c}">${capFirst(c)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Price ($)</label>
        <input type="number" class="form-control" id="pPrice" placeholder="0.00" min="0" step="0.01" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Image URL</label>
      <input type="text" class="form-control" id="pImg" placeholder="https://…" />
    </div>
    <div class="form-group">
      <label class="form-label">Description</label>
      <textarea class="form-control" id="pDesc" placeholder="Describe the product specifications…"></textarea>
    </div>
    <div style="display:flex;gap:1rem;justify-content:flex-end;margin-top:1rem">
      <button class="btn btn-ghost" onclick="closeModal()"><i class="fas fa-xmark"></i> Discard</button>
      <button class="btn btn-primary" onclick="saveNewProduct()"><i class="fas fa-floppy-disk"></i> Save Product</button>
    </div>`);
}

async function saveNewProduct() {
  const title = $('#pTitle')?.value.trim(), category = $('#pCat')?.value;
  const price = parseFloat($('#pPrice')?.value), image = $('#pImg')?.value.trim();
  const description = $('#pDesc')?.value.trim();
  if (!title || !price) { showToast('Please fill required fields', 'warning'); return; }
  await apiFetch(`${API}/products`, { method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({title,price,description,image:image||'https://via.placeholder.com/300',category}) });
  state.products.unshift({ id:Date.now(), title, price, description,
    image:image||'https://via.placeholder.com/300', category, rating:{rate:0,count:0} });
  closeModal(); showToast(`"${title}" added`); renderInvTable();
}

function openEditProductModal(id) {
  const p = state.products.find(x=>x.id===id); if (!p) return;
  openModal(`
    <div class="modal-title"><i class="fas fa-pen-to-square" style="color:var(--accent);margin-right:0.5rem"></i>Edit Product</div>
    <div class="form-group">
      <label class="form-label">Product Title</label>
      <input type="text" class="form-control" id="epTitle" value="${p.title.replace(/"/g,'&quot;')}" />
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Category</label>
        <select class="form-control" id="epCat">
          ${state.categories.map(c=>`<option value="${c}" ${p.category===c?'selected':''}>${capFirst(c)}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">Price ($)</label>
        <input type="number" class="form-control" id="epPrice" value="${p.price}" min="0" step="0.01" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Image URL</label>
      <input type="text" class="form-control" id="epImg" value="${p.image}" />
    </div>
    <div class="form-group">
      <label class="form-label">Description</label>
      <textarea class="form-control" id="epDesc">${p.description}</textarea>
    </div>
    <div style="display:flex;gap:1rem;justify-content:flex-end;margin-top:1rem">
      <button class="btn btn-ghost" onclick="closeModal()"><i class="fas fa-xmark"></i> Discard</button>
      <button class="btn btn-primary" onclick="saveEditProduct(${id})"><i class="fas fa-floppy-disk"></i> Save Changes</button>
    </div>`);
}

async function saveEditProduct(id) {
  const p = state.products.find(x=>x.id===id); if (!p) return;
  p.title       = $('#epTitle')?.value.trim()      || p.title;
  p.category    = $('#epCat')?.value               || p.category;
  p.price       = parseFloat($('#epPrice')?.value) || p.price;
  p.image       = $('#epImg')?.value.trim()        || p.image;
  p.description = $('#epDesc')?.value.trim()       || p.description;
  await apiFetch(`${API}/products/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(p) });
  closeModal(); showToast('Product updated'); renderInvTable();
}

function deleteProduct(id, name) {
  showConfirm('Delete Product?',
    `Are you sure you want to remove '${name}' from the catalog? This action is irreversible.`,
    async () => {
      await apiFetch(`${API}/products/${id}`, {method:'DELETE'});
      state.products = state.products.filter(p=>p.id!==id);
      showToast(`"${name}" deleted`); renderInvTable();
    });
}

// ===== CUSTOMERS =====
async function renderCustomers() {
  $('#adminContent').innerHTML = `
    <div class="page-header">
      <div class="page-title">User Directory</div>
      <div class="page-subtitle">Manage and view all registered customers</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1.25rem;margin-bottom:1.5rem">
      <div class="stat-card">
        <div class="stat-label">Total Customers</div>
        <div class="stat-row"><div class="stat-value" id="totalCust">—</div><div class="stat-icon" style="color:#60a5fa"><i class="fas fa-users"></i></div></div>
        <div class="stat-change"><i class="fas fa-arrow-trend-up"></i> +12%</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Active Now</div>
        <div class="stat-row"><div class="stat-value">842</div><div class="stat-icon" style="color:var(--success)"><i class="fas fa-circle" style="font-size:0.7rem"></i></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Pending Approval</div>
        <div class="stat-row"><div class="stat-value">24</div><div class="stat-icon" style="color:var(--warning)"><i class="fas fa-clock"></i></div></div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Retention Rate</div>
        <div class="stat-row"><div class="stat-value">94.2%</div><div class="stat-icon" style="color:var(--success)"><i class="fas fa-chart-line"></i></div></div>
        <div class="stat-change">High</div>
      </div>
    </div>
    <div class="table-card">
      <div class="table-inner-header">
        <div style="display:flex;align-items:center;gap:0.5rem">
          <i class="fas fa-filter" style="color:var(--text3);font-size:0.85rem"></i>
          <input type="text" class="table-search" placeholder="Filter by name…"
            value="${state.usersSearch}" oninput="updateUsersSearch(this.value)" />
        </div>
        <div style="display:flex;align-items:center;gap:0.75rem">
          <span id="userPageInfo" style="font-size:0.78rem;color:var(--text3)"></span>
          <button class="btn btn-ghost btn-sm"><i class="fas fa-download"></i> Export List</button>
          <button class="btn btn-primary btn-sm"><i class="fas fa-user-plus"></i> Add New User</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>City</th><th>Actions</th></tr></thead>
          <tbody id="usersTableBody">
            <tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text3)">
              <i class="fas fa-spinner fa-spin"></i> Loading users…
            </td></tr>
          </tbody>
        </table>
      </div>
      <div id="usersPagination"></div>
    </div>`;

  const users = await fetchUsers();
  const el = $('#totalCust');
  if (el) el.textContent = (users.length * 1248).toLocaleString();
  renderUsersTable();
}

function updateUsersSearch(v) { state.usersSearch = v; state.usersPage = 1; renderUsersTable(); }

function renderUsersTable() {
  let users = [...state.users];
  if (state.usersSearch) users = users.filter(u =>
    `${u.name?.firstname} ${u.name?.lastname}`.toLowerCase().includes(state.usersSearch.toLowerCase()));
  const perPage = 8, total = users.length;
  const pages = Math.ceil(total / perPage) || 1;
  const items = users.slice((state.usersPage-1)*perPage, state.usersPage*perPage);
  const tbody = $('#usersTableBody'), pag = $('#usersPagination'), info = $('#userPageInfo');
  if (!tbody) return;
  if (info) info.textContent = `Showing ${(state.usersPage-1)*perPage+1}–${Math.min(state.usersPage*perPage,total)} of ${(total*1248).toLocaleString()}`;

  tbody.innerHTML = items.map(u => {
    const name = `${capFirst(u.name?.firstname||'')} ${capFirst(u.name?.lastname||'')}`;
    const initials = `${(u.name?.firstname||'?')[0]}${(u.name?.lastname||'?')[0]}`.toUpperCase();
    return `<tr>
      <td><div class="user-name-cell">
        <div class="user-avatar-sm">${initials}</div>
        <div class="user-name-info">
          <div class="name">${name}</div>
          <div class="uid">ID: #USER-${u.id}${Math.floor(Math.random()*9000+1000)}</div>
        </div>
      </div></td>
      <td style="color:var(--text2)">${u.email}</td>
      <td style="color:var(--text2)">${u.phone}</td>
      <td>${capFirst(u.address?.city||'—')}</td>
      <td><div class="action-btns">
        <button class="btn btn-icon btn-ghost btn-sm" title="View"><i class="fas fa-eye"></i></button>
        <button class="btn btn-icon btn-ghost btn-sm" title="Edit"><i class="fas fa-pen-to-square"></i></button>
      </div></td>
    </tr>`;
  }).join('') || `<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--text3)">No users found</td></tr>`;

  if (pag) pag.innerHTML = paginationHTML(state.usersPage,pages,'setUsersPage',total,(state.usersPage-1)*perPage+1,Math.min(state.usersPage*perPage,total));
}
function setUsersPage(p) { state.usersPage = p; renderUsersTable(); }

// ===== ANALYTICS =====
async function renderAnalytics() {
  $('#adminContent').innerHTML = `
    <div class="page-header">
      <div class="page-title">Analytics</div>
      <div class="page-subtitle">Store performance metrics</div>
    </div>
    <div class="analytics-grid">
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-title"><i class="fas fa-chart-area" style="color:var(--accent);margin-right:0.5rem"></i>Revenue Over Time</div>
        </div>
        <canvas id="revenueChart" height="200"></canvas>
      </div>
      <div class="chart-card">
        <div class="chart-header">
          <div class="chart-title"><i class="fas fa-chart-pie" style="color:var(--accent);margin-right:0.5rem"></i>Sales by Category</div>
        </div>
        <canvas id="categoryChart" height="200"></canvas>
      </div>
    </div>`;
  drawRevenueChart();
  drawCategoryPieChart();
}

function drawRevenueChart() {
  const canvas = $('#revenueChart'); if (!canvas) return;
  canvas.width = canvas.parentElement.clientWidth-48; canvas.height=200;
  const ctx=canvas.getContext('2d'), months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const vals=[1200,1800,1500,2200,1900,2800,2400,3100,2700,3400,3200,3800];
  const max=Math.max(...vals), chartH=canvas.height-40, w=canvas.width;
  ctx.clearRect(0,0,w,canvas.height);
  const pts=vals.map((v,i)=>({x:40+(i/(vals.length-1))*(w-60),y:10+chartH-(v/max)*chartH}));
  const gr=ctx.createLinearGradient(0,0,0,chartH);
  gr.addColorStop(0,'rgba(233,69,96,0.3)'); gr.addColorStop(1,'rgba(233,69,96,0)');
  ctx.beginPath(); ctx.moveTo(pts[0].x,chartH+10);
  pts.forEach(p=>ctx.lineTo(p.x,p.y));
  ctx.lineTo(pts[pts.length-1].x,chartH+10); ctx.closePath(); ctx.fillStyle=gr; ctx.fill();
  ctx.beginPath(); pts.forEach((p,i)=>i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y));
  ctx.strokeStyle='#e94560'; ctx.lineWidth=2.5; ctx.stroke();
  pts.forEach((p,i)=>{
    ctx.beginPath(); ctx.arc(p.x,p.y,4,0,Math.PI*2); ctx.fillStyle='#e94560'; ctx.fill();
    ctx.fillStyle='rgba(168,178,216,0.7)'; ctx.font='10px Inter'; ctx.textAlign='center';
    ctx.fillText(months[i],p.x,canvas.height-4);
  });
}

function drawCategoryPieChart() {
  const canvas=$('#categoryChart'); if (!canvas) return;
  canvas.width=canvas.parentElement.clientWidth-48; canvas.height=200;
  const ctx=canvas.getContext('2d');
  const data=[35,28,20,17], labels=['Electronics','Clothing','Jewelery','Other'];
  const colors=['#e94560','#0f3460','#60a5fa','#00d4aa'];
  const total=data.reduce((a,b)=>a+b,0);
  const cx=canvas.width/3, cy=canvas.height/2, r=Math.min(cy,80)-10;
  let angle=-Math.PI/2;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  data.forEach((v,i)=>{
    const sl=(v/total)*Math.PI*2;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,r,angle,angle+sl);
    ctx.closePath(); ctx.fillStyle=colors[i]; ctx.fill(); angle+=sl;
  });
  labels.forEach((l,i)=>{
    const x=canvas.width/2+20, y=30+i*38;
    ctx.fillStyle=colors[i]; ctx.fillRect(x,y-8,14,14);
    ctx.fillStyle='#a8b2d8'; ctx.font='12px Inter'; ctx.textAlign='left';
    ctx.fillText(`${l} (${data[i]}%)`,x+20,y+4);
  });
}

// ===== ADMIN PROFILE =====
async function renderAdminProfile() {
  const u        = state.session?.user;
  const username = u?.username || 'mor_2314';
  const initials = username.substring(0, 2).toUpperCase();

  // Fetch real user data from API
  let profile = null;
  try {
    const users = await apiFetch(`${API}/users`);
    profile = (users || []).find(x => x.username === username) || null;
  } catch { /* ignore */ }

  const name   = profile ? `${capFirst(profile.name?.firstname||'')} ${capFirst(profile.name?.lastname||'')}`.trim() : 'Admin User';
  const email  = profile?.email  || 'admin@cybermart.com';
  const phone  = profile?.phone  || '—';
  const city   = profile ? capFirst(profile.address?.city || '—') : '—';
  const street = profile ? `${profile.address?.number||''} ${capFirst(profile.address?.street||'')}`.trim() : '—';
  const zip    = profile?.address?.zipcode || '—';

  const totalOrders = state.orders.length;
  const totalRev    = state.orders.reduce((s, o) => s + (o.total || 0), 0);

  $('#adminContent').innerHTML = `
    <div class="page-header">
      <div class="page-title">My Account</div>
      <div class="page-subtitle">Your admin profile and account details</div>
    </div>

    <div class="admin-profile-grid">

      <!-- Left: identity card -->
      <div class="admin-profile-card">
        <div class="admin-profile-avatar">${initials}</div>
        <div class="admin-profile-name">${name}</div>
        <div class="admin-profile-username">@${username}</div>
        <div class="admin-profile-role-badge">
          <i class="fas fa-shield-halved"></i> SUPERADMIN
        </div>
        <div class="admin-profile-divider"></div>
        <div class="admin-profile-meta">
          <div class="admin-meta-row"><i class="fas fa-envelope"></i> ${email}</div>
          <div class="admin-meta-row"><i class="fas fa-phone"></i> ${phone}</div>
          <div class="admin-meta-row"><i class="fas fa-location-dot"></i> ${city}</div>
        </div>
        <button class="btn btn-danger" style="width:100%;justify-content:center;margin-top:1.5rem" onclick="logout()">
          <i class="fas fa-right-from-bracket"></i> Sign Out
        </button>
      </div>

      <!-- Right: details + stats -->
      <div style="display:flex;flex-direction:column;gap:1.5rem">

        <!-- Stats row -->
        <div class="admin-profile-stats">
          <div class="admin-pstat">
            <div class="admin-pstat-val" style="color:var(--accent)">${state.products.length || '—'}</div>
            <div class="admin-pstat-lbl">Products</div>
          </div>
          <div class="admin-pstat">
            <div class="admin-pstat-val" style="color:#60a5fa">${totalOrders}</div>
            <div class="admin-pstat-lbl">Orders</div>
          </div>
          <div class="admin-pstat">
            <div class="admin-pstat-val" style="color:var(--success)">${formatPrice(totalRev)}</div>
            <div class="admin-pstat-lbl">Revenue</div>
          </div>
        </div>

        <!-- Personal Info -->
        <div class="settings-card">
          <h3><i class="fas fa-id-card" style="color:var(--accent);margin-right:0.4rem"></i>Personal Information</h3>
          <p>Account details pulled from the user directory.</p>
          <div class="admin-info-grid">
            <div class="admin-info-item"><span class="admin-info-lbl">Full Name</span><span class="admin-info-val">${name}</span></div>
            <div class="admin-info-item"><span class="admin-info-lbl">Username</span><span class="admin-info-val">@${username}</span></div>
            <div class="admin-info-item"><span class="admin-info-lbl">Email</span><span class="admin-info-val">${email}</span></div>
            <div class="admin-info-item"><span class="admin-info-lbl">Phone</span><span class="admin-info-val">${phone}</span></div>
            <div class="admin-info-item"><span class="admin-info-lbl">City</span><span class="admin-info-val">${city}</span></div>
            <div class="admin-info-item"><span class="admin-info-lbl">Street</span><span class="admin-info-val">${street}</span></div>
            <div class="admin-info-item"><span class="admin-info-lbl">ZIP</span><span class="admin-info-val">${zip}</span></div>
            <div class="admin-info-item"><span class="admin-info-lbl">Role</span><span class="admin-info-val" style="color:var(--accent)">Superadmin</span></div>
          </div>
        </div>

        <!-- Security -->
        <div class="settings-card">
          <h3><i class="fas fa-lock" style="color:var(--accent);margin-right:0.4rem"></i>Security</h3>
          <p>Manage your admin credentials and session.</p>
          <div class="toggle-row">
            <span class="toggle-label"><i class="fas fa-key"></i> Change Password</span>
            <button class="btn btn-ghost btn-sm" onclick="showToast('Password change coming soon','info')">Update</button>
          </div>
          <div class="toggle-row">
            <span class="toggle-label"><i class="fas fa-shield-halved"></i> Two-Factor Auth</span>
            <button class="btn btn-ghost btn-sm" onclick="showToast('2FA setup coming soon','info')">Enable</button>
          </div>
          <div class="toggle-row" style="margin-bottom:0">
            <span class="toggle-label"><i class="fas fa-clock-rotate-left"></i> Current Session</span>
            <button class="btn btn-danger btn-sm" onclick="logout()">End Session</button>
          </div>
        </div>

      </div>
    </div>`;
}

// ===== SETTINGS =====
function renderSettings() {
  const isDark = state.settings.theme === 'dark';
  $('#adminContent').innerHTML = `
    <div class="page-header">
      <div class="page-title">Settings</div>
      <div class="page-subtitle">Configure your store preferences</div>
    </div>
    <div class="settings-grid">
      <div class="settings-card">
        <h3><i class="fas fa-palette" style="color:var(--accent);margin-right:0.4rem"></i>Appearance</h3>
        <p>Customize the look and feel of your admin panel.</p>
        <div class="toggle-row">
          <span class="toggle-label"><i class="fas fa-moon"></i> Dark Mode</span>
          <label class="toggle-switch">
            <input type="checkbox" ${isDark?'checked':''} onchange="toggleTheme()" />
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>
      <div class="settings-card">
        <h3><i class="fas fa-coins" style="color:var(--accent);margin-right:0.4rem"></i>Currency</h3>
        <p>Choose the currency symbol displayed throughout the store.</p>
        <div class="currency-options">
          ${['$','€','£'].map(c=>`
            <button class="currency-btn${state.settings.currency===c?' active':''}" onclick="setCurrency('${c}')">
              ${c} ${c==='$'?'USD':c==='€'?'EUR':'GBP'}
            </button>`).join('')}
        </div>
      </div>
      <div class="settings-card">
        <h3><i class="fas fa-bell" style="color:var(--accent);margin-right:0.4rem"></i>Notifications</h3>
        <p>Control which alerts you receive.</p>
        <div class="toggle-row">
          <span class="toggle-label"><i class="fas fa-bag-shopping"></i> Order Notifications</span>
          <label class="toggle-switch"><input type="checkbox" checked /><span class="toggle-slider"></span></label>
        </div>
        <div class="toggle-row">
          <span class="toggle-label"><i class="fas fa-user-plus"></i> New User Alerts</span>
          <label class="toggle-switch"><input type="checkbox" /><span class="toggle-slider"></span></label>
        </div>
      </div>
      <div class="settings-card danger-zone">
        <h3><i class="fas fa-triangle-exclamation"></i> Danger Zone</h3>
        <p>Irreversible actions that affect all stored data.</p>
        <button class="btn btn-danger" onclick="resetAllData()">
          <i class="fas fa-trash-can"></i> Reset All Data
        </button>
      </div>
    </div>`;
}

function setCurrency(c) {
  state.settings.currency = c; saveSettings();
  showToast(`Currency changed to ${c}`); renderSettings();
}

function resetAllData() {
  showConfirm('Reset All Data?',
    'This will clear cart, orders, session, and all local data permanently.',
    () => {
      localStorage.clear();
      showToast('All data has been reset', 'warning');
      setTimeout(() => window.location.href = 'index.html', 1200);
    });
}

// ===== INIT =====
(function init() {
  applyTheme();

  if (!isLoggedIn() || !isAdmin()) {
    renderDashboardLogin();
    return;
  }

  // Set admin user info
  const u = state.session?.user;
  if (u) {
    const name = capFirst(u.name?.firstname || u.username || 'Admin');
    const el = $('#adminUsername');
    if (el) el.textContent = name + ' User';
    const av = $('#adminAvatar');
    if (av) av.textContent = name[0].toUpperCase() + 'U';
  }

  // Route from hash
  const hash = window.location.hash.replace('#','') || 'dashboard';
  const validPages = ['dashboard','orders','inventory','customers','analytics','settings'];
  const page = validPages.includes(hash) ? hash : 'dashboard';
  state.adminPage = page;
  $$('.sidebar-link').forEach(l => l.classList.toggle('active', l.dataset.page === page));
  renderPage(page);

  // Hash routing
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#','');
    if (validPages.includes(h)) { state.adminPage = h; $$('.sidebar-link').forEach(l=>l.classList.toggle('active',l.dataset.page===h)); renderPage(h); }
  });

  // Hide loading
  setTimeout(() => {
    const ls = $('#loadingScreen');
    if (ls) { ls.classList.add('hidden'); setTimeout(()=>ls.remove(),500); }
  }, 500);
})();
