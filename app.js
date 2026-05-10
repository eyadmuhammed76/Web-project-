// ===== CONFIG & STATE =====
const API = 'https://fakestoreapi.com';

const state = {
  products:     [],
  categories:   [],
  cart:         JSON.parse(localStorage.getItem('cm_cart')     || '[]'),
  orders:       JSON.parse(localStorage.getItem('cm_orders')   || '[]'),
  wishlist:     JSON.parse(localStorage.getItem('cm_wishlist') || '[]'),
  session:      JSON.parse(localStorage.getItem('cm_session')  || 'null'),
  settings:     JSON.parse(localStorage.getItem('cm_settings') || '{"currency":"$","theme":"dark"}'),
  currentRoute: 'home',
  routeParam:   null,
  shopPage:     1,
  shopFilter:   'all',
  shopSearch:   '',
  shopSort:     'default',
  shopPriceMax: 1000,
};

// ===== UTILS =====
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const currSym = () => state.settings.currency || '$';
function formatPrice(n) { return `${currSym()}${parseFloat(n).toFixed(2)}`; }
function capFirst(str)  { return str ? str.charAt(0).toUpperCase() + str.slice(1) : ''; }

function catIcon(cat) {
  const map = {
    'electronics':     '<i class="fas fa-laptop"></i>',
    'jewelery':        '<i class="fas fa-gem"></i>',
    "men's clothing":  '<i class="fas fa-shirt"></i>',
    "women's clothing":'<i class="fas fa-person-dress"></i>',
  };
  return map[cat] || '<i class="fas fa-tag"></i>';
}

function starsHTML(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return `<span class="stars">${
    Array.from({length:5}, (_,i) => {
      if (i < full)           return '<i class="fas fa-star filled"></i>';
      if (i === full && half) return '<i class="fas fa-star-half-stroke half"></i>';
      return '<i class="far fa-star empty"></i>';
    }).join('')
  }</span>`;
}

function skeletonCards(n) {
  return Array.from({length:n}, () => `
    <div class="skeleton-card">
      <div class="skeleton skeleton-img"></div>
      <div class="skeleton skeleton-line medium"></div>
      <div class="skeleton skeleton-line short"></div>
      <div class="skeleton skeleton-line medium"></div>
    </div>`).join('');
}

function paginationHTML(current, total, fn, totalItems, from, to) {
  if (total <= 1) return '';
  const p = [];
  p.push(`<span class="page-info">Showing ${from}–${to} of ${totalItems}</span>`);
  p.push(`<button class="page-btn" onclick="${fn}(${current-1})" ${current<=1?'disabled':''}><i class="fas fa-chevron-left"></i></button>`);
  let s = Math.max(1,current-2), e = Math.min(total,s+4);
  if (e-s<4) s = Math.max(1,e-4);
  if (s>1) { p.push(`<button class="page-btn" onclick="${fn}(1)">1</button>`); if(s>2) p.push(`<span style="color:var(--text3);padding:0 4px">…</span>`); }
  for (let i=s;i<=e;i++) p.push(`<button class="page-btn${i===current?' active':''}" onclick="${fn}(${i})">${i}</button>`);
  if (e<total) { if(e<total-1) p.push(`<span style="color:var(--text3);padding:0 4px">…</span>`); p.push(`<button class="page-btn" onclick="${fn}(${total})">${total}</button>`); }
  p.push(`<button class="page-btn" onclick="${fn}(${current+1})" ${current>=total?'disabled':''}><i class="fas fa-chevron-right"></i></button>`);
  return `<div class="pagination">${p.join('')}</div>`;
}

// ===== TOAST =====
function showToast(msg, type = 'success') {
  const icons = { success:'<i class="fas fa-circle-check"></i>', error:'<i class="fas fa-circle-xmark"></i>',
    info:'<i class="fas fa-circle-info"></i>', warning:'<i class="fas fa-triangle-exclamation"></i>' };
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span class="toast-icon">${icons[type]}</span><span class="toast-text">${msg}</span>`;
  $('#toastContainer').appendChild(t);
  setTimeout(() => { t.style.animation='fadeOut 0.3s forwards'; setTimeout(()=>t.remove(),300); }, 3200);
}

// ===== CONFIRM DIALOG =====
function showConfirm(title, msg, cb) {
  $('#confirmTitle').textContent = title;
  $('#confirmMsg').textContent   = msg;
  $('#confirmOverlay').classList.add('open');
  $('#confirmYes').onclick = () => { closeConfirm(); cb(); };
}
function closeConfirm() { $('#confirmOverlay').classList.remove('open'); }

// ===== MODAL =====
function openModal(html, maxWidth = '540px') {
  $('#modalBody').innerHTML  = html;
  $('#modal').style.maxWidth = maxWidth;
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
  const html  = document.documentElement;
  const next  = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  state.settings.theme = next;
  saveSettings();
  syncThemeIcon(next);
}
function syncThemeIcon(theme) {
  $$('#themeToggleBtn i').forEach(i => { i.className = `fas ${theme==='light'?'fa-sun':'fa-moon'}`; });
}
function applyTheme() {
  const t = state.settings.theme || 'dark';
  document.documentElement.setAttribute('data-theme', t);
  syncThemeIcon(t);
}
function saveSettings() { localStorage.setItem('cm_settings', JSON.stringify(state.settings)); }

// ===== WISHLIST STATE =====
function saveWishlist() { localStorage.setItem('cm_wishlist', JSON.stringify(state.wishlist)); updateWishlistBadge(); }

function updateWishlistBadge() {
  const count = state.wishlist.length;
  $$('.wishlist-badge').forEach(b => { b.textContent = count; b.style.display = count ? 'flex' : 'none'; });
}

function isWishlisted(id) { return state.wishlist.some(i => i.id === id); }

function toggleWishlist(product, btn) {
  const idx = state.wishlist.findIndex(i => i.id === product.id);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
    showToast('Removed from wishlist', 'info');
    if (btn) btn.classList.remove('active');
  } else {
    state.wishlist.push(product);
    showToast('<i class="fas fa-heart" style="color:var(--accent)"></i> Added to wishlist!');
    if (btn) btn.classList.add('active');
  }
  saveWishlist();
}

// ===== CART STATE =====
function saveCart() { localStorage.setItem('cm_cart', JSON.stringify(state.cart)); updateCartBadge(); }

function updateCartBadge() {
  const total = state.cart.reduce((s,i) => s+i.qty, 0);
  $$('.cart-badge').forEach(b => { b.textContent = total; b.style.display = total ? 'flex' : 'none'; });
}

function addToCart(product, qty = 1) {
  const existing = state.cart.find(i => i.id === product.id);
  if (existing) existing.qty += qty;
  else state.cart.push({ ...product, qty });
  saveCart();
  showToast(`"${product.title.substring(0,28)}…" added to cart`);
}

function removeFromCart(id) {
  state.cart = state.cart.filter(i => i.id !== id);
  saveCart();
}

function updateCartQty(id, delta) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else saveCart();
  renderCartPage();
}

function setCartQty(id, val) {
  const item = state.cart.find(i => i.id === id);
  if (!item) return;
  const q = parseInt(val);
  if (q <= 0) { removeFromCart(id); renderCartPage(); return; }
  item.qty = q; saveCart(); renderCartPage();
}

function cartSubtotal() { return state.cart.reduce((s,i) => s+i.price*i.qty, 0); }

// ===== AUTH =====
function saveSession(data)  { state.session = data; localStorage.setItem('cm_session', JSON.stringify(data)); }
function clearSession()     { state.session = null; localStorage.removeItem('cm_session'); }
function isLoggedIn()       { return !!state.session?.token; }
function isAdmin()          { return state.session?.isAdmin === true; }

function handleUserBtn() {
  if (isLoggedIn()) { isAdmin() ? goDashboard() : navigate('account'); }
  else navigate('login');
}

function logout() {
  clearSession();
  updateUserBtn();
  showToast('Logged out successfully');
  navigate('home');
}

function goDashboard() { window.location.href = 'dashboard.html'; }

function updateUserBtn() {
  const btn = $('#userBtn');
  if (!btn) return;
  if (isLoggedIn() && !isAdmin()) {
    const username = state.session?.user?.username || 'User';
    btn.innerHTML = `<span class="nav-user-avatar">${username.substring(0,2).toUpperCase()}</span>`;
    btn.title     = `${username} — My Account`;
  } else {
    btn.innerHTML = '<i class="fas fa-user"></i>';
    btn.title     = 'Account';
  }
}

// ===== LOCAL USERS =====
function getLocalUsers()        { return JSON.parse(localStorage.getItem('cm_users') || '[]'); }
function saveLocalUsers(users)  { localStorage.setItem('cm_users', JSON.stringify(users)); }
function findLocalUser(username){ return getLocalUsers().find(u => u.username.toLowerCase() === username.toLowerCase()) || null; }

// ===== API =====
async function apiFetch(url, opts = {}) {
  try { const r = await fetch(url, opts); return await r.json(); }
  catch(e) { console.error('API:', e); return null; }
}
async function fetchProducts() {
  if (state.products.length) return state.products;
  state.products = await apiFetch(`${API}/products`) || [];
  return state.products;
}
async function fetchCategories() {
  if (state.categories.length) return state.categories;
  state.categories = await apiFetch(`${API}/products/categories`) || [];
  return state.categories;
}
async function apiLogin(username, password) {
  return apiFetch(`${API}/auth/login`, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ username, password }),
  });
}

// ===== ROUTER =====
function navigate(route, param = null) {
  state.currentRoute = route;
  state.routeParam   = param;
  window.location.hash = param ? `${route}-${param}` : route;
  render();
}

function routeFromHash(hash) {
  if (hash.startsWith('product-')) {
    state.currentRoute = 'product';
    state.routeParam   = hash.split('-')[1];
  } else {
    state.currentRoute = hash || 'home';
  }
  render();
}

function render() {
  const route = state.currentRoute || 'home';

  const footer = $('#siteFooter');
  const hideFooter = ['login', 'account'];
  if (footer) footer.style.display = hideFooter.includes(route) ? 'none' : '';

  window.scrollTo({ top:0, behavior:'smooth' });

  switch (route) {
    case 'home':         renderHome();                        break;
    case 'shop':         renderShop();                        break;
    case 'product':      renderProductDetail(state.routeParam);break;
    case 'cart':         renderCartPage();                    break;
    case 'orders':       renderOrdersPage();                  break;
    case 'login':        renderLogin();                       break;
    case 'deals':        renderDeals();                       break;
    case 'new-arrivals': renderNewArrivals();                 break;
    case 'account':      renderAccount();                     break;
    case 'about':        renderAbout();                       break;
    case 'privacy':      renderPrivacy();                     break;
    case 'contact':      renderContact();                     break;
    case 'wishlist':     renderWishlist();                    break;
    default:             renderHome();
  }

  $$('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.route === route));
}

// ===== MOBILE MENU =====
function toggleMobileMenu() { $('#mobileMenu').classList.toggle('open'); }
function closeMobileMenu()  { $('#mobileMenu')?.classList.remove('open'); }

// ===== INIT (runs after all page scripts are loaded) =====
window.addEventListener('load', function () {
  applyTheme();
  updateCartBadge();
  updateWishlistBadge();
  updateUserBtn();

  setTimeout(() => {
    const ls = $('#loadingScreen');
    if (ls) { ls.style.opacity = '0'; setTimeout(() => ls.remove(), 400); }
  }, 600);

  routeFromHash(window.location.hash.replace('#', '') || 'home');

  window.addEventListener('hashchange', () => {
    routeFromHash(window.location.hash.replace('#', '') || 'home');
  });

  // Nav search
  const ns = $('#navSearch');
  if (ns) {
    ns.addEventListener('input', e => {
      state.shopSearch = e.target.value;
      if (state.currentRoute !== 'shop') navigate('shop');
      else handleShopSearch(e.target.value);
    });
    ns.addEventListener('keydown', e => {
      if (e.key === 'Enter') { state.shopSearch = e.target.value; navigate('shop'); }
    });
  }

  // Back-to-top
  window.addEventListener('scroll', () => {
    const btn = $('#backToTop');
    if (btn) btn.classList.toggle('visible', window.scrollY > 400);
  });
});
