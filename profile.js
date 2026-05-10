// ===== LOGIN / REGISTER PAGE =====
function renderLogin(tab = 'login') {
  if (isLoggedIn()) { navigate('home'); return; }
  $('#mainContent').innerHTML = buildAuthPage(tab);
}

function buildAuthPage(tab) {
  const isLogin = tab === 'login';
  return `
    <div class="login-wrap">
      <div class="login-card ${isLogin ? '' : 'login-card-wide'}">
        <div class="login-logo">CYBERMART</div>
        <div class="login-sub">${isLogin ? 'Welcome back! Sign in to continue.' : 'Create your CYBERMART account.'}</div>
        <div class="login-tabs">
          <div class="login-tab ${isLogin?'active':''}" onclick="switchLoginTab('login')">
            <i class="fas fa-right-to-bracket"></i> Sign In
          </div>
          <div class="login-tab ${!isLogin?'active':''}" onclick="switchLoginTab('register')">
            <i class="fas fa-user-plus"></i> Register
          </div>
        </div>
        ${isLogin ? buildSignInForm() : buildRegisterForm()}
      </div>
    </div>`;
}

function buildSignInForm() {
  return `
    <div class="login-hint">
      <i class="fas fa-circle-info login-hint-icon"></i>
      <div>Register a new account, or use demo: <strong>mor_2314</strong> / <strong>83r5^_</strong></div>
    </div>
    <div class="form-group">
      <label class="form-label">Username</label>
      <input type="text" class="form-control" id="loginUser" placeholder="Enter your username" autocomplete="username" />
    </div>
    <div class="form-group">
      <label class="form-label">Password</label>
      <div class="input-group">
        <input type="password" class="form-control" id="loginPass" placeholder="Enter your password" autocomplete="current-password" />
        <button class="input-group-btn" onclick="togglePassVis('loginPass',this)" title="Show/Hide">
          <i class="fas fa-eye"></i>
        </button>
      </div>
    </div>
    <button class="btn btn-primary" style="width:100%;justify-content:center;padding:0.9rem;margin-top:0.5rem"
      id="loginBtn" onclick="doLogin()">
      <i class="fas fa-right-to-bracket"></i> Sign In
    </button>
    <p class="login-switch">Don't have an account? <a onclick="switchLoginTab('register')">Register here</a></p>`;
}

function buildRegisterForm() {
  return `
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">First Name</label>
        <input type="text" class="form-control" id="regFirst" placeholder="John" autocomplete="given-name" />
      </div>
      <div class="form-group">
        <label class="form-label">Last Name</label>
        <input type="text" class="form-control" id="regLast" placeholder="Doe" autocomplete="family-name" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Username</label>
      <div class="input-group">
        <span class="input-group-prefix"><i class="fas fa-at"></i></span>
        <input type="text" class="form-control" id="regUser" placeholder="Choose a username" autocomplete="username" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Email Address</label>
      <div class="input-group">
        <span class="input-group-prefix"><i class="fas fa-envelope"></i></span>
        <input type="email" class="form-control" id="regEmail" placeholder="john@example.com" autocomplete="email" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Password</label>
      <div class="input-group">
        <input type="password" class="form-control" id="regPass" placeholder="Min. 6 characters"
          autocomplete="new-password" oninput="checkPasswordStrength(this.value)" />
        <button class="input-group-btn" onclick="togglePassVis('regPass',this)" title="Show/Hide">
          <i class="fas fa-eye"></i>
        </button>
      </div>
      <div class="password-strength" id="passStrength" style="display:none">
        <div class="strength-bar" id="strengthBar"></div>
        <span class="strength-label" id="strengthLabel"></span>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Confirm Password</label>
      <div class="input-group">
        <input type="password" class="form-control" id="regPassConfirm" placeholder="Repeat your password" autocomplete="new-password" />
        <button class="input-group-btn" onclick="togglePassVis('regPassConfirm',this)" title="Show/Hide">
          <i class="fas fa-eye"></i>
        </button>
      </div>
    </div>
    <button class="btn btn-primary" style="width:100%;justify-content:center;padding:0.9rem;margin-top:0.5rem"
      id="registerBtn" onclick="doRegister()">
      <i class="fas fa-user-plus"></i> Create Account
    </button>
    <p class="login-switch">Already have an account? <a onclick="switchLoginTab('login')">Sign in here</a></p>`;
}

function switchLoginTab(tab) { $('#mainContent').innerHTML = buildAuthPage(tab); }

function togglePassVis(inputId, btn) {
  const inp = $(`#${inputId}`);
  if (!inp) return;
  const isPass  = inp.type === 'password';
  inp.type       = isPass ? 'text' : 'password';
  btn.innerHTML  = isPass ? '<i class="fas fa-eye-slash"></i>' : '<i class="fas fa-eye"></i>';
}

function checkPasswordStrength(val) {
  const wrap = $('#passStrength'), bar = $('#strengthBar'), label = $('#strengthLabel');
  if (!wrap) return;
  if (!val) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'flex';
  let score = 0;
  if (val.length >= 6)           score++;
  if (val.length >= 10)          score++;
  if (/[A-Z]/.test(val))         score++;
  if (/[0-9]/.test(val))         score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const levels = [
    {label:'Too short',  color:'#e94560', width:'20%'},
    {label:'Weak',       color:'#e94560', width:'35%'},
    {label:'Fair',       color:'#f0a500', width:'55%'},
    {label:'Good',       color:'#60a5fa', width:'75%'},
    {label:'Strong',     color:'#00d4aa', width:'90%'},
    {label:'Very strong',color:'#00d4aa', width:'100%'},
  ];
  const lvl = levels[Math.min(score,5)];
  bar.style.width      = lvl.width;
  bar.style.background = lvl.color;
  label.textContent    = lvl.label;
  label.style.color    = lvl.color;
}

// ===== REGISTER =====
function doRegister() {
  const first   = $('#regFirst')?.value.trim();
  const last    = $('#regLast')?.value.trim();
  const user    = $('#regUser')?.value.trim();
  const email   = $('#regEmail')?.value.trim();
  const pass    = $('#regPass')?.value;
  const confirm = $('#regPassConfirm')?.value;

  if (!first||!last||!user||!email||!pass||!confirm) { showToast('Please fill in all fields','warning'); return; }
  if (user.length < 3)                  { showToast('Username must be at least 3 characters','warning'); return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Please enter a valid email address','warning'); return; }
  if (pass.length < 6)                  { showToast('Password must be at least 6 characters','warning'); return; }
  if (pass !== confirm)                 { showToast('Passwords do not match','error'); return; }
  if (user.toLowerCase() === 'mor_2314'){ showToast('That username is reserved','error'); return; }
  if (findLocalUser(user))              { showToast('Username already taken — choose another','error'); return; }

  const btn = $('#registerBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account…';
  btn.disabled  = true;

  const newUser = { username:user, password:pass, firstName:first, lastName:last, email,
    createdAt: new Date().toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) };
  const users = getLocalUsers();
  users.push(newUser);
  saveLocalUsers(users);

  setTimeout(() => {
    const token = `local_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    saveSession({ token, user:{username:user,firstName:first,lastName:last,email}, isAdmin:false });
    showToast(`Welcome to CYBERMART, ${first}!`);
    updateUserBtn();
    navigate('home');
  }, 600);
}

// ===== SIGN IN =====
async function doLogin() {
  const user = $('#loginUser')?.value.trim();
  const pass = $('#loginPass')?.value.trim();
  if (!user||!pass) { showToast('Please fill in all fields','warning'); return; }

  const btn = $('#loginBtn');
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing in…';
  btn.disabled  = true;

  // Local users first
  const localUser = findLocalUser(user);
  if (localUser) {
    btn.innerHTML = '<i class="fas fa-right-to-bracket"></i> Sign In';
    btn.disabled  = false;
    if (localUser.password !== pass) { showToast('Incorrect password','error'); return; }
    const token = `local_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    saveSession({ token, user:{username:localUser.username,firstName:localUser.firstName,lastName:localUser.lastName,email:localUser.email}, isAdmin:false });
    showToast(`Welcome back, ${localUser.firstName||user}!`);
    updateUserBtn();
    navigate('home');
    return;
  }

  // Fake Store API fallback
  const data = await apiLogin(user, pass);
  btn.innerHTML = '<i class="fas fa-right-to-bracket"></i> Sign In';
  btn.disabled  = false;

  if (data?.token) {
    saveSession({ token:data.token, user:{username:user}, isAdmin: user==='mor_2314' });
    showToast(`Welcome back, ${user}!`);
    updateUserBtn();
    navigate('home');
  } else {
    showToast('No account found. Please register first.','error');
  }
}

// ===== ACCOUNT PAGE =====
async function renderAccount() {
  if (!isLoggedIn()) { navigate('login'); return; }

  const username   = state.session?.user?.username || 'User';
  const initials   = username.substring(0,2).toUpperCase();
  const userOrders = [...state.orders].filter(o => o.customer === username).reverse();

  const localUser = findLocalUser(username);
  let profile = null;
  if (!localUser) {
    try {
      const list = await apiFetch(`${API}/users`);
      profile = (list||[]).find(u => u.username === username) || null;
    } catch { /* ignore */ }
  }

  const name   = localUser
    ? `${capFirst(localUser.firstName||'')} ${capFirst(localUser.lastName||'')}`.trim() || username
    : profile ? `${capFirst(profile.name?.firstname||'')} ${capFirst(profile.name?.lastname||'')}`.trim() : username;
  const email  = localUser?.email  || profile?.email  || state.session?.user?.email || '—';
  const phone  = profile?.phone    || '—';
  const city   = profile ? capFirst(profile.address?.city  || '—') : '—';
  const street = profile ? `${profile.address?.number||''} ${capFirst(profile.address?.street||'')}`.trim() : '—';
  const zip    = profile?.address?.zipcode || '—';
  const totalSpent = userOrders.reduce((s,o) => s+(o.total||0), 0);

  $('#mainContent').innerHTML = `
    <div class="account-page">
      <aside class="account-sidebar">
        <div class="account-profile-card">
          <div class="account-big-avatar">${initials}</div>
          <div class="account-display-name">${name}</div>
          <div class="account-username">@${username}</div>
          <div class="account-badge"><i class="fas fa-circle-check"></i> Verified Member</div>
          ${localUser?`<div style="font-size:0.72rem;color:var(--text3);margin-top:0.4rem"><i class="fas fa-calendar-days"></i> Joined ${localUser.createdAt}</div>`:''}
        </div>
        <nav class="account-nav">
          <button class="account-nav-btn active" id="tabOverview"  onclick="switchAccountTab('overview')"><i class="fas fa-chart-pie"></i> Overview</button>
          <button class="account-nav-btn"        id="tabOrders"   onclick="switchAccountTab('orders')">
            <i class="fas fa-bag-shopping"></i> My Orders
            ${userOrders.length?`<span class="account-nav-badge">${userOrders.length}</span>`:''}
          </button>
          <button class="account-nav-btn"        id="tabProfile"  onclick="switchAccountTab('profile')"><i class="fas fa-id-card"></i> Profile Info</button>
          <button class="account-nav-btn"        id="tabSecurity" onclick="switchAccountTab('security')"><i class="fas fa-lock"></i> Security</button>
        </nav>
        <button class="account-logout-btn" onclick="logout()">
          <i class="fas fa-right-from-bracket"></i> Sign Out
        </button>
      </aside>
      <div class="account-main" id="accountMain"></div>
    </div>`;

  window._accountData = { username, name, email, phone, city, street, zip, userOrders, totalSpent, initials };
  switchAccountTab('overview');
}

function switchAccountTab(tab) {
  $$('.account-nav-btn').forEach(b => b.classList.remove('active'));
  const active = $(`#tab${tab.charAt(0).toUpperCase()+tab.slice(1)}`);
  if (active) active.classList.add('active');

  const d    = window._accountData || {};
  const main = $('#accountMain');
  if (!main) return;

  if (tab === 'overview') {
    main.innerHTML = `
      <div class="account-section-title">Overview</div>
      <div class="account-stats-row">
        <div class="account-stat-card">
          <div class="account-stat-icon" style="color:var(--accent)"><i class="fas fa-bag-shopping"></i></div>
          <div class="account-stat-val">${d.userOrders.length}</div>
          <div class="account-stat-lbl">Total Orders</div>
        </div>
        <div class="account-stat-card">
          <div class="account-stat-icon" style="color:var(--success)"><i class="fas fa-dollar-sign"></i></div>
          <div class="account-stat-val">${formatPrice(d.totalSpent)}</div>
          <div class="account-stat-lbl">Total Spent</div>
        </div>
        <div class="account-stat-card">
          <div class="account-stat-icon" style="color:#60a5fa"><i class="fas fa-clock-rotate-left"></i></div>
          <div class="account-stat-val">${d.userOrders.filter(o=>o.status==='Pending').length}</div>
          <div class="account-stat-lbl">Pending</div>
        </div>
        <div class="account-stat-card">
          <div class="account-stat-icon" style="color:#a855f7"><i class="fas fa-circle-check"></i></div>
          <div class="account-stat-val">${d.userOrders.filter(o=>o.status==='Delivered').length}</div>
          <div class="account-stat-lbl">Delivered</div>
        </div>
      </div>
      ${d.userOrders.length ? `
        <div class="account-section-title" style="margin-top:1.5rem">Recent Orders</div>
        <div class="account-orders-list">${d.userOrders.slice(0,3).map(o=>accountOrderRow(o)).join('')}</div>
        <button class="btn btn-ghost btn-sm" style="margin-top:1rem" onclick="switchAccountTab('orders')">
          View all orders <i class="fas fa-arrow-right"></i>
        </button>` : `
        <div class="account-empty">
          <i class="fas fa-bag-shopping"></i>
          <p>No orders yet. <a onclick="navigate('shop')" style="color:var(--accent);cursor:pointer">Start shopping →</a></p>
        </div>`}`;
  }

  if (tab === 'orders') {
    main.innerHTML = `
      <div class="account-section-title">My Orders (${d.userOrders.length})</div>
      ${d.userOrders.length ? `
        <div class="account-orders-list">${d.userOrders.map(o=>accountOrderRow(o)).join('')}</div>` : `
        <div class="account-empty">
          <i class="fas fa-bag-shopping"></i>
          <p>No orders yet. <a onclick="navigate('shop')" style="color:var(--accent);cursor:pointer">Start shopping →</a></p>
        </div>`}`;
  }

  if (tab === 'profile') {
    main.innerHTML = `
      <div class="account-section-title">Profile Information</div>
      <div class="account-profile-info">
        <div class="account-info-group">
          <div class="account-info-row"><span class="account-info-label"><i class="fas fa-user"></i> Full Name</span><span class="account-info-value">${d.name}</span></div>
          <div class="account-info-row"><span class="account-info-label"><i class="fas fa-at"></i> Username</span><span class="account-info-value">@${d.username}</span></div>
          <div class="account-info-row"><span class="account-info-label"><i class="fas fa-envelope"></i> Email</span><span class="account-info-value">${d.email}</span></div>
          <div class="account-info-row"><span class="account-info-label"><i class="fas fa-phone"></i> Phone</span><span class="account-info-value">${d.phone}</span></div>
        </div>
        <div class="account-info-group">
          <div class="account-section-sub">Shipping Address</div>
          <div class="account-info-row"><span class="account-info-label"><i class="fas fa-location-dot"></i> Street</span><span class="account-info-value">${d.street}</span></div>
          <div class="account-info-row"><span class="account-info-label"><i class="fas fa-city"></i> City</span><span class="account-info-value">${d.city}</span></div>
          <div class="account-info-row"><span class="account-info-label"><i class="fas fa-envelope"></i> ZIP</span><span class="account-info-value">${d.zip}</span></div>
        </div>
      </div>`;
  }

  if (tab === 'security') {
    main.innerHTML = `
      <div class="account-section-title">Security</div>
      <div class="account-security-card">
        <div class="account-security-row">
          <div><div class="account-security-label"><i class="fas fa-key"></i> Password</div><div class="account-security-sub">Change your account password</div></div>
          <button class="btn btn-ghost btn-sm" onclick="showToast('Password change coming soon','info')">Change</button>
        </div>
        <div class="account-security-row">
          <div><div class="account-security-label"><i class="fas fa-shield-halved"></i> Two-Factor Auth</div><div class="account-security-sub">Add an extra layer of security</div></div>
          <button class="btn btn-ghost btn-sm" onclick="showToast('2FA setup coming soon','info')">Enable</button>
        </div>
        <div class="account-security-row">
          <div><div class="account-security-label"><i class="fas fa-clock-rotate-left"></i> Active Session</div><div class="account-security-sub">Signed in today</div></div>
          <button class="btn btn-danger btn-sm" onclick="logout()">Sign Out</button>
        </div>
      </div>`;
  }
}
