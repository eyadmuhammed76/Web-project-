// ===== HOME PAGE =====
async function renderHome() {
  $('#mainContent').innerHTML = `
    <section class="hero">
      <div class="hero-bg-img"></div>
      <div class="hero-content">
        <div class="hero-eyebrow">EVOLVING COMMERCE</div>
        <h1 class="hero-title">THE FUTURE OF<br><span class="highlight">HIGH-TECH</span> SHOPPING</h1>
        <p class="hero-desc">Discover the most advanced selection of electronics, apparel, and jewelry curated for the digital pioneer.</p>
        <div class="hero-actions">
          <button class="btn-hero-primary" onclick="navigate('shop')">
            <i class="fas fa-store"></i> Shop Now
          </button>
          <button class="btn-hero-secondary" onclick="navigate('deals')">
            <i class="fas fa-bolt"></i> Flash Deals
          </button>
        </div>
      </div>
    </section>
    <div style="background:var(--bg2);border-top:1px solid var(--border)">
      <div class="section">
        <div class="section-heading">
          <h2>Browse Categories</h2>
          <a onclick="navigate('shop')" style="cursor:pointer">View All <i class="fas fa-arrow-right"></i></a>
        </div>
        <div class="categories-grid" id="homeCats">${skeletonCards(4)}</div>
      </div>
      <div class="section" style="padding-top:0">
        <div class="section-heading">
          <h2>Featured Products</h2>
          <a onclick="navigate('shop')" style="cursor:pointer">View All <i class="fas fa-arrow-right"></i></a>
        </div>
        <div class="products-grid" id="homeFeatured">${skeletonCards(8)}</div>
      </div>
    </div>`;

  const [cats, prods] = await Promise.all([fetchCategories(), fetchProducts()]);

  $('#homeCats').innerHTML = cats.map(c => `
    <div class="cat-card" data-cat="${c}" onclick="navigate('shop');setTimeout(()=>filterByCategory(this.dataset.cat),100)">
      <div class="cat-icon">${catIcon(c)}</div>
      <div class="cat-name">${capFirst(c)}</div>
    </div>`).join('');

  $('#homeFeatured').innerHTML = prods.slice(0, 8).map(p => productCardHTML(p)).join('');
}

function filterByCategory(cat) { state.shopFilter = cat; renderShop(); }

// ===== SHOP PAGE =====
async function renderShop() {
  $('#mainContent').innerHTML = `
    <div class="shop-layout">
      <aside class="shop-sidebar">
        <h3>Categories</h3>
        <div class="cat-filter-list" id="catFilters">
          <button class="cat-filter-btn ${state.shopFilter==='all'?'active':''}" data-cat="all" onclick="setShopFilter('all',this)">
            <span class="cat-filter-icon"><i class="fas fa-border-all"></i></span> All Products
          </button>
        </div>
        <h3>Price Range</h3>
        <div class="price-range-wrap">
          <input type="range" class="range-slider" min="0" max="1000" value="${state.shopPriceMax}"
            id="priceSlider" oninput="updatePriceFilter(this.value)" />
          <div class="range-labels"><span>$0</span><span id="priceLabel">$${state.shopPriceMax}+</span></div>
        </div>
        <div style="margin-top:1.5rem">
          <div class="promo-label"><i class="fas fa-bolt"></i> PROMO ACTIVE</div>
          <div class="promo-banner">
            <div class="promo-text">Get 20% off on all Electronics this weekend.</div>
          </div>
        </div>
      </aside>
      <div class="shop-main">
        <div class="shop-header">
          <div class="shop-title">Explore the Shop</div>
          <div class="shop-desc">Discover the latest in high-performance hardware and apparel.</div>
        </div>
        <div class="shop-controls">
          <div class="shop-search-wrap">
            <span class="shop-search-icon"><i class="fas fa-magnifying-glass"></i></span>
            <input type="text" class="shop-search" placeholder="Search products…"
              id="shopSearch" value="${state.shopSearch}" oninput="handleShopSearch(this.value)" />
          </div>
          <div style="display:flex;align-items:center;gap:0.75rem">
            <span style="font-size:0.78rem;color:var(--text3)">Sort by:</span>
            <select class="sort-select" onchange="handleShopSort(this.value)">
              <option value="default"    ${state.shopSort==='default'   ?'selected':''}>Latest Arrivals</option>
              <option value="price-asc"  ${state.shopSort==='price-asc' ?'selected':''}>Price: Low → High</option>
              <option value="price-desc" ${state.shopSort==='price-desc'?'selected':''}>Price: High → Low</option>
              <option value="rating"     ${state.shopSort==='rating'    ?'selected':''}>Top Rated</option>
            </select>
          </div>
        </div>
        <div class="products-grid" id="shopGrid">${skeletonCards(8)}</div>
        <div id="shopPagination"></div>
      </div>
    </div>`;

  const [cats] = await Promise.all([fetchCategories(), fetchProducts()]);

  cats.forEach(c => {
    const btn = document.createElement('button');
    btn.className  = 'cat-filter-btn' + (state.shopFilter === c ? ' active' : '');
    btn.dataset.cat = c;
    btn.innerHTML  = `<span class="cat-filter-icon">${catIcon(c)}</span> ${capFirst(c)}`;
    btn.onclick    = function() { setShopFilter(c, this); };
    $('#catFilters').appendChild(btn);
  });

  renderShopGrid();
}

function setShopFilter(cat) {
  state.shopFilter = cat; state.shopPage = 1;
  $$('.cat-filter-btn').forEach(b => b.classList.toggle('active', b.dataset.cat === cat));
  renderShopGrid();
}
function handleShopSearch(v)  { state.shopSearch = v; state.shopPage = 1; renderShopGrid(); }
function handleShopSort(v)    { state.shopSort = v; renderShopGrid(); }
function updatePriceFilter(v) {
  state.shopPriceMax = parseInt(v);
  const lbl = $('#priceLabel');
  if (lbl) lbl.textContent = `$${v}+`;
  renderShopGrid();
}

function getFilteredProducts() {
  let p = [...state.products];
  if (state.shopFilter !== 'all') p = p.filter(x => x.category === state.shopFilter);
  if (state.shopSearch)           p = p.filter(x => x.title.toLowerCase().includes(state.shopSearch.toLowerCase()));
  p = p.filter(x => x.price <= state.shopPriceMax);
  if (state.shopSort === 'price-asc')  p.sort((a,b) => a.price - b.price);
  if (state.shopSort === 'price-desc') p.sort((a,b) => b.price - a.price);
  if (state.shopSort === 'rating')     p.sort((a,b) => b.rating.rate - a.rating.rate);
  return p;
}

function renderShopGrid() {
  const grid = $('#shopGrid'), pag = $('#shopPagination');
  if (!grid) return;
  const perPage = 8;
  const all   = getFilteredProducts();
  const pages = Math.ceil(all.length / perPage);
  const start = (state.shopPage - 1) * perPage;
  const items = all.slice(start, start + perPage);

  if (!items.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:4rem;color:var(--text2)">
      <i class="fas fa-magnifying-glass" style="font-size:2.5rem;margin-bottom:1rem;display:block;color:var(--text3)"></i>
      <div style="font-size:1.1rem;font-weight:700">No products found</div>
      <div style="font-size:0.85rem;margin-top:0.4rem">Try adjusting your filters</div>
    </div>`;
    if (pag) pag.innerHTML = '';
    return;
  }

  grid.innerHTML = items.map(p => productCardHTML(p)).join('');
  if (pag) pag.innerHTML = paginationHTML(state.shopPage, pages, 'setShopPage', all.length, start+1, Math.min(start+perPage, all.length));
}

function setShopPage(p) { state.shopPage = p; renderShopGrid(); window.scrollTo({top:300,behavior:'smooth'}); }

function productCardHTML(p) {
  const isNew  = p.id % 3 === 0;
  const isSale = p.id % 5 === 0;
  const safeP  = JSON.stringify(p).replace(/"/g, '&quot;');
  const wl     = isWishlisted(p.id);
  return `
    <div class="product-card" onclick="navigate('product','${p.id}')">
      ${isNew  ? '<span class="product-badge badge-new"><i class="fas fa-bolt"></i> New Arrival</span>'  : ''}
      ${isSale ? '<span class="product-badge badge-sale"><i class="fas fa-tag"></i> SALE -20%</span>' : ''}
      <button class="btn-wishlist${wl?' active':''}" title="${wl?'Remove from Wishlist':'Add to Wishlist'}"
        onclick="event.stopPropagation();toggleWishlist(${safeP},this)">
        <i class="fas fa-heart"></i>
      </button>
      <div class="product-img-wrap">
        <img class="product-img" src="${p.image}" alt="${p.title}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-title">${p.title.length>50?p.title.substring(0,50)+'…':p.title}</div>
        <div class="product-rating">
          ${starsHTML(p.rating.rate)}
          <span class="rating-count">(${p.rating.count})</span>
        </div>
        <div class="product-footer">
          <div class="price-wrap">
            <span class="price">${formatPrice(p.price)}</span>
            ${isSale?`<span class="price-orig">${formatPrice(p.price*1.25)}</span>`:''}
          </div>
          <button class="btn-cart" onclick="event.stopPropagation();addToCart(${safeP})">
            <i class="fas fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>`;
}

// ===== DEALS PAGE =====
let _countdownTimer = null;

async function renderDeals() {
  await fetchProducts();
  const dealProducts = state.products.filter((_,i) => i%5===0 || i%3===0).slice(0,12);
  const endTime = new Date();
  endTime.setHours(23, 59, 59, 0);

  $('#mainContent').innerHTML = `
    <div class="page-header" style="padding:2rem 2rem 0">
      <div class="page-title"><i class="fas fa-bolt" style="color:var(--accent)"></i> Flash Deals</div>
      <div class="page-subtitle">Limited-time offers — grab them before they're gone!</div>
    </div>
    <div class="deals-banner">
      <div class="deals-banner-text">
        <div class="deals-label"><i class="fas fa-fire"></i> TODAY'S DEALS END IN</div>
        <div class="deals-countdown">
          <div class="countdown-block"><span class="cd-num" id="cdH">00</span><span class="cd-unit">hrs</span></div>
          <span class="cd-sep">:</span>
          <div class="countdown-block"><span class="cd-num" id="cdM">00</span><span class="cd-unit">min</span></div>
          <span class="cd-sep">:</span>
          <div class="countdown-block"><span class="cd-num" id="cdS">00</span><span class="cd-unit">sec</span></div>
        </div>
      </div>
    </div>
    <div class="section">
      <div class="products-grid">${dealProducts.map(p => dealCardHTML(p)).join('')}</div>
    </div>`;

  startCountdown(endTime);
}

function dealCardHTML(p) {
  const discount  = p.id % 5 === 0 ? 30 : 20;
  const origPrice = p.price / (1 - discount/100);
  const safeP     = JSON.stringify(p).replace(/"/g, '&quot;');
  const wl        = isWishlisted(p.id);
  return `
    <div class="product-card" onclick="navigate('product','${p.id}')">
      <span class="product-badge badge-sale"><i class="fas fa-tag"></i> -${discount}% OFF</span>
      <button class="btn-wishlist${wl?' active':''}" title="${wl?'Remove from Wishlist':'Add to Wishlist'}"
        onclick="event.stopPropagation();toggleWishlist(${safeP},this)">
        <i class="fas fa-heart"></i>
      </button>
      <div class="product-img-wrap">
        <img class="product-img" src="${p.image}" alt="${p.title}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-title">${p.title.length>50?p.title.substring(0,50)+'…':p.title}</div>
        <div class="product-rating">${starsHTML(p.rating.rate)}<span class="rating-count">(${p.rating.count})</span></div>
        <div class="product-footer">
          <div class="price-wrap">
            <span class="price">${formatPrice(p.price)}</span>
            <span class="price-orig">${formatPrice(origPrice)}</span>
          </div>
          <button class="btn-cart" onclick="event.stopPropagation();addToCart(${safeP})">
            <i class="fas fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>`;
}

function startCountdown(endTime) {
  if (_countdownTimer) clearInterval(_countdownTimer);
  function tick() {
    let diff  = Math.max(0, endTime - new Date());
    const h   = Math.floor(diff / 3600000); diff -= h * 3600000;
    const m   = Math.floor(diff / 60000);   diff -= m * 60000;
    const s   = Math.floor(diff / 1000);
    const pad = n => String(n).padStart(2,'0');
    const cdH = $('#cdH'), cdM = $('#cdM'), cdS = $('#cdS');
    if (!cdH) { clearInterval(_countdownTimer); return; }
    cdH.textContent = pad(h);
    cdM.textContent = pad(m);
    cdS.textContent = pad(s);
  }
  tick();
  _countdownTimer = setInterval(tick, 1000);
}

// ===== NEW ARRIVALS PAGE =====
async function renderNewArrivals() {
  await fetchProducts();
  const newProds = state.products.filter(p => p.id % 3 === 0);

  $('#mainContent').innerHTML = `
    <div class="page-header" style="padding:2rem 2rem 0">
      <div class="page-title"><i class="fas fa-rocket" style="color:var(--accent)"></i> New Arrivals</div>
      <div class="page-subtitle">Fresh drops — just landed in our catalog.</div>
    </div>
    <div class="section">
      <div class="new-arrivals-banner">
        <div class="na-badge"><i class="fas fa-certificate"></i> JUST DROPPED</div>
        <div class="na-title">Latest Tech &amp; Fashion</div>
        <div class="na-sub">Be the first to own the newest additions to our collection.</div>
      </div>
      <div class="products-grid" style="margin-top:1.5rem">
        ${newProds.map(p => newArrivalCardHTML(p)).join('')}
      </div>
    </div>`;
}

function newArrivalCardHTML(p) {
  const safeP = JSON.stringify(p).replace(/"/g, '&quot;');
  const wl    = isWishlisted(p.id);
  return `
    <div class="product-card" onclick="navigate('product','${p.id}')">
      <span class="product-badge badge-new"><i class="fas fa-bolt"></i> New Arrival</span>
      <button class="btn-wishlist${wl?' active':''}" title="${wl?'Remove from Wishlist':'Add to Wishlist'}"
        onclick="event.stopPropagation();toggleWishlist(${safeP},this)">
        <i class="fas fa-heart"></i>
      </button>
      <div class="product-img-wrap">
        <img class="product-img" src="${p.image}" alt="${p.title}" loading="lazy" />
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-title">${p.title.length>50?p.title.substring(0,50)+'…':p.title}</div>
        <div class="product-rating">${starsHTML(p.rating.rate)}<span class="rating-count">(${p.rating.count})</span></div>
        <div class="product-footer">
          <div class="price-wrap"><span class="price">${formatPrice(p.price)}</span></div>
          <button class="btn-cart" onclick="event.stopPropagation();addToCart(${safeP})">
            <i class="fas fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>`;
}
