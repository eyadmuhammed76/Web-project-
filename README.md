# CYBERMART — Full Project Code Documentation

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture & How It Works](#2-architecture--how-it-works)
3. [File Structure](#3-file-structure)
4. [index.html — Page Skeleton](#4-indexhtml--page-skeleton)
5. [style.css — Styling System](#5-stylecss--styling-system)
6. [app.js — Core Engine](#6-appjs--core-engine)
7. [products.js — Shop & Product Pages](#7-productsjs--shop--product-pages)
8. [product_show.js — Product Detail Page](#8-product_showjs--product-detail-page)
9. [cart.js — Shopping Cart](#9-cartjs--shopping-cart)
10. [orders.js — Checkout & Orders](#10-ordersjs--checkout--orders)
11. [profile.js — Login, Register & Account](#11-profilejs--login-register--account)
12. [wishlist.js — Wishlist Page](#12-wishlistjs--wishlist-page)
13. [about.js — About Page](#13-aboutjs--about-page)
14. [privacy.js — Privacy Policy Page](#14-privacyjs--privacy-policy-page)
15. [contact.js — Contact Page](#15-contactjs--contact-page)
16. [dashboard.html — Admin Panel Layout](#16-dashboardhtml--admin-panel-layout)
17. [dashboard.js — Admin Panel Logic](#17-dashboardjs--admin-panel-logic)
18. [dashboard.css — Admin Panel Styles](#18-dashboardcss--admin-panel-styles)
19. [Data Flow Diagram](#19-data-flow-diagram)
20. [localStorage Keys Reference](#20-localstorage-keys-reference)
21. [All Routes Reference](#21-all-routes-reference)
22. [API Reference](#22-api-reference)

---

## 1. Project Overview

CYBERMART is a fully client-side e-commerce Single Page Application (SPA) built with:

- **HTML** — one page shell (`index.html`) + one admin page (`dashboard.html`)
- **CSS** — `style.css` (customer site) + `dashboard.css` (admin panel)
- **Vanilla JavaScript** — no frameworks, no build tools, no dependencies

**External services used:**
| Service | Purpose |
|---|---|
| [Fake Store API](https://fakestoreapi.com) | Products, categories, users, authentication |
| [Google Fonts (Inter)](https://fonts.google.com) | Typography |
| [Font Awesome 6.5.1](https://fontawesome.com) | All icons throughout the site |
| [Unsplash](https://unsplash.com) | Hero background image |

---

## 2. Architecture & How It Works

### Single Page Application (SPA)

The entire customer-facing website lives inside one HTML file (`index.html`). There is **no page reload** when navigating. Instead:

1. The URL hash changes (e.g. `#shop`, `#cart`, `#product-3`)
2. JavaScript reads the hash and decides which "page" to render
3. The content of `<main id="mainContent">` is replaced with new HTML

This is called **hash-based routing**.

```
User clicks "Shop"
      ↓
navigate('shop')         ← sets window.location.hash = '#shop'
      ↓
render()                 ← reads state.currentRoute = 'shop'
      ↓
renderShop()             ← replaces #mainContent innerHTML
```

### Script Loading Order

The scripts are loaded at the bottom of `index.html` in this exact order:

```html
<script src="app.js"></script>          <!-- 1. Core: state, utils, router -->
<script src="products.js"></script>     <!-- 2. Home, Shop, Deals, New Arrivals -->
<script src="product_show.js"></script> <!-- 3. Product detail page -->
<script src="cart.js"></script>         <!-- 4. Cart page -->
<script src="orders.js"></script>       <!-- 5. Checkout & orders -->
<script src="profile.js"></script>      <!-- 6. Login, Register, Account -->
<script src="about.js"></script>        <!-- 7. About page -->
<script src="privacy.js"></script>      <!-- 8. Privacy policy page -->
<script src="contact.js"></script>      <!-- 9. Contact page -->
<script src="wishlist.js"></script>     <!-- 10. Wishlist page -->
```

`app.js` uses `window.addEventListener('load', ...)` to start the app — this fires **after all scripts are parsed**, so every page function is guaranteed to exist before routing starts.

### Theme System

The entire color scheme is controlled by CSS custom properties (variables) on the `<html>` element:

- Dark mode: `<html data-theme="dark">` → `:root` variables are used
- Light mode: `<html data-theme="light">` → `[data-theme="light"]` overrides the variables

No classes, no JavaScript color changes — just one attribute swap.

---

## 3. File Structure

```
project/
│
├── index.html          ← Customer website shell
├── style.css           ← Customer website styles
│
├── app.js              ← Core engine (state, router, utils, auth, cart, wishlist)
├── products.js         ← Home, Shop, Deals, New Arrivals pages + card HTML builders
├── product_show.js     ← Single product detail page
├── cart.js             ← Shopping cart page
├── orders.js           ← Checkout, receipt modal, orders page
├── profile.js          ← Login/Register forms + Customer account page
├── wishlist.js         ← Wishlist page
├── about.js            ← About page
├── privacy.js          ← Privacy policy page
├── contact.js          ← Contact page
│
├── dashboard.html      ← Admin panel shell (separate page)
├── dashboard.css       ← Admin panel styles
└── dashboard.js        ← Admin panel logic (all-in-one)
```

---

## 4. index.html — Page Skeleton

`index.html` is the **shell** — it never changes. JavaScript fills it with content.

### Key Elements

| Element | ID | Purpose |
|---|---|---|
| Loading screen | `#loadingScreen` | Shown for 600ms on first load, then fades out |
| Customer navbar | `#customerNav` | Top navigation bar |
| Mobile menu | `#mobileMenu` | Dropdown menu for small screens |
| Main content area | `#mainContent` | **The only area that changes** — all pages render here |
| Footer | `#siteFooter` | Bottom footer (hidden on login/account pages) |
| Back to top button | `#backToTop` | Appears when scrolled > 400px |
| Toast container | `#toastContainer` | Where notification toasts appear |
| Modal overlay | `#modalOverlay` | Global modal dialog (used for receipt, product details etc.) |
| Confirm dialog | `#confirmOverlay` | Bottom-right confirmation popup (e.g. "Are you sure?") |

### Navbar Actions

```html
<!-- Wishlist button with live badge -->
<button onclick="navigate('wishlist')">
  <i class="fas fa-heart"></i>
  <span class="wishlist-badge" id="wishlistBadge">0</span>
</button>

<!-- Cart button with live badge -->
<button onclick="navigate('cart')">
  <i class="fas fa-cart-shopping"></i>
  <span class="cart-badge" id="cartBadge">0</span>
</button>

<!-- Theme toggle (moon/sun icon) -->
<button onclick="toggleTheme()" id="themeToggleBtn">
  <i class="fas fa-moon"></i>
</button>

<!-- User button: shows icon when logged out, initials avatar when logged in -->
<button id="userBtn" onclick="handleUserBtn()">
  <i class="fas fa-user"></i>
</button>
```

---

## 5. style.css — Styling System

### CSS Variables (Design Tokens)

All colors, shadows, and spacing are defined as variables at the top of the file:

```css
:root {
  /* Dark theme (default) */
  --bg:       #1a1a2e;   /* Page background */
  --bg2:      #16213e;   /* Navbar, footer, cards */
  --bg3:      #0f3460;   /* Input backgrounds, sidebar */
  --card:     #1e2a45;   /* Card surfaces */
  --card2:    #243352;   /* Secondary card surfaces */
  --accent:   #e94560;   /* Primary brand color (red) */
  --accent2:  #c73652;   /* Hover state of accent */
  --text:     #ffffff;   /* Primary text */
  --text2:    #a8b2d8;   /* Secondary text */
  --text3:    #6b7db3;   /* Muted/placeholder text */
  --border:   #2a3a5c;   /* Border color */
  --success:  #00d4aa;   /* Green */
  --warning:  #f0a500;   /* Orange */
  --danger:   #e94560;   /* Red (same as accent) */
  --shadow:   0 4px 24px rgba(0,0,0,0.4);
  --radius:   12px;
  --radius-sm:8px;
  --transition:0.2s ease;
}

/* Light theme overrides */
[data-theme="light"] {
  --bg:    #f0f2f5;
  --bg2:   #ffffff;
  --bg3:   #e8ecf4;
  --card:  #ffffff;
  --card2: #f8f9fc;
  --text:  #1a1a2e;
  --text2: #4a5568;
  --text3: #718096;
  --border:#e2e8f0;
  --shadow:0 4px 24px rgba(0,0,0,0.08);
}
```

**Every component** uses these variables instead of hardcoded colors, so the entire site switches themes with just one attribute change on `<html>`.

### Key CSS Sections

| Section | What it styles |
|---|---|
| `RESET` | Box-sizing, margin/padding zero, scrollbar |
| `LOADING SCREEN` | Fade-in/out loading overlay |
| `NAVBAR` | Fixed top navigation bar |
| `BUTTONS (.btn)` | All button variants: primary, ghost, danger, success |
| `FORMS` | Input, select, textarea, label styles |
| `BADGES` | Small colored labels (success, warning, danger, info) |
| `MODAL` | Centered overlay dialog |
| `CONFIRM` | Bottom-right confirmation popup |
| `TOAST` | Slide-in notification messages |
| `SKELETON` | Shimmer loading placeholders |
| `HERO` | Full-height homepage hero section |
| `PRODUCTS GRID` | Responsive product card grid |
| `PRODUCT CARD` | Individual product card with hover effect |
| `SHOP PAGE` | Sidebar + product grid layout |
| `CART` | Cart items list + order summary |
| `LOGIN` | Centered auth card with tabs |
| `ACCOUNT PAGE` | Sidebar navigation + tab content layout |
| `ORDERS PAGE` | Order card list with item previews |
| `WISHLIST` | Wishlist page and heart button on cards |
| `STATIC PAGES` | About, Privacy, Contact shared styles |
| `DEALS / NEW ARRIVALS` | Hero banners and countdown timer |
| `FOOTER` | Multi-column footer layout |
| `RESPONSIVE` | Media queries for tablet and mobile |

---

## 6. app.js — Core Engine

This is the most important file. It runs first and provides **everything** the other files depend on.

### Global State Object

```javascript
const state = {
  products:     [],        // All products fetched from API (cached after first fetch)
  categories:   [],        // All categories (cached after first fetch)
  cart:         [...],     // Cart items array, loaded from localStorage on startup
  orders:       [...],     // All placed orders, loaded from localStorage
  wishlist:     [...],     // Saved products, loaded from localStorage
  session:      {...},     // Logged-in user data (token, username, isAdmin flag)
  settings:     {...},     // App settings: { currency: "$", theme: "dark" }
  currentRoute: 'home',    // Which page is currently shown
  routeParam:   null,      // Extra data for the route (e.g. product ID)
  shopPage:     1,         // Current page number in shop pagination
  shopFilter:   'all',     // Current category filter in shop
  shopSearch:   '',        // Current search text in shop
  shopSort:     'default', // Current sort option in shop
  shopPriceMax: 1000,      // Current max price slider value in shop
};
```

### Utility Functions

| Function | What it does |
|---|---|
| `$(selector)` | Shortcut for `document.querySelector(selector)` |
| `$$(selector)` | Shortcut for `[...document.querySelectorAll(selector)]` |
| `formatPrice(n)` | Formats a number as `$12.99` (uses currency from settings) |
| `capFirst(str)` | Capitalizes the first letter of a string |
| `catIcon(cat)` | Returns the Font Awesome icon HTML for a category name |
| `starsHTML(rating)` | Builds 5-star rating HTML with filled, half, and empty stars |
| `skeletonCards(n)` | Returns n skeleton loading card HTML strings |
| `paginationHTML(...)` | Builds full pagination controls HTML with smart page range |

### Toast Notifications

```javascript
showToast('message')             // Green success toast
showToast('message', 'error')    // Red error toast
showToast('message', 'warning')  // Orange warning toast
showToast('message', 'info')     // Blue info toast
```

Toasts auto-dismiss after 3.2 seconds with a fade-out animation.

### Confirm Dialog

```javascript
showConfirm('Title', 'Are you sure?', () => {
  // This callback runs only when user clicks "Confirm"
  doSomethingDangerous();
});
```

A small dialog appears in the bottom-right corner. Clicking "Cancel" closes it without running the callback.

### Modal

```javascript
openModal('<p>Any HTML content here</p>', '540px'); // maxWidth optional
closeModal(); // Closes it programmatically
// Also closes when: user clicks backdrop OR presses Escape key
```

### Theme

```javascript
toggleTheme()    // Switches between dark ↔ light, saves to localStorage
applyTheme()     // Reads saved theme and applies it on page load
syncThemeIcon()  // Updates the navbar moon/sun icon
```

### Wishlist Functions

```javascript
isWishlisted(id)              // Returns true/false — is this product saved?
toggleWishlist(product, btn)  // Add or remove product, toggle button's .active class
saveWishlist()                // Saves state.wishlist to localStorage + updates badge
updateWishlistBadge()         // Updates the heart badge count in navbar
```

### Cart Functions

```javascript
addToCart(product, qty)       // Add product to cart (merges if already there)
removeFromCart(id)            // Remove product by ID
updateCartQty(id, delta)      // Increment/decrement qty by delta (+1 or -1)
setCartQty(id, val)           // Set exact quantity from input field
cartSubtotal()                // Returns total price of all cart items
saveCart()                    // Saves to localStorage + updates badge
updateCartBadge()             // Updates the cart count badge in navbar
```

### Authentication Functions

```javascript
isLoggedIn()           // Returns true if there's a valid session token
isAdmin()              // Returns true if session has isAdmin: true
saveSession(data)      // Saves session object to state + localStorage
clearSession()         // Removes session from state + localStorage
handleUserBtn()        // Click handler: goes to account, dashboard, or login page
logout()               // Clears session, shows toast, navigates home
goDashboard()          // Redirects to dashboard.html
updateUserBtn()        // Updates navbar button: shows initials avatar or user icon
```

### Local User Functions

These manage users registered directly on the site (not from the API):

```javascript
getLocalUsers()          // Reads cm_users array from localStorage
saveLocalUsers(users)    // Writes updated users array to localStorage
findLocalUser(username)  // Finds a user by username (case-insensitive)
```

### API Functions

```javascript
apiFetch(url, opts)    // Wrapper around fetch() with try/catch error handling
fetchProducts()        // Gets all products (cached — only fetches once per session)
fetchCategories()      // Gets all categories (cached — only fetches once)
apiLogin(user, pass)   // POST to /auth/login, returns { token } or null
```

### Router

```javascript
navigate('shop')             // Go to shop page
navigate('product', '5')     // Go to product detail page for product ID 5
routeFromHash('product-5')   // Parse URL hash and call render()
render()                     // The main dispatcher — calls the right renderXxx() function
```

The `render()` function:
1. Decides whether to show/hide the footer
2. Scrolls to the top
3. Calls the appropriate render function via a `switch` statement
4. Updates the active state of navbar links

### Initialization

```javascript
window.addEventListener('load', function () {
  applyTheme();          // Apply saved dark/light theme
  updateCartBadge();     // Show correct cart count
  updateWishlistBadge(); // Show correct wishlist count
  updateUserBtn();       // Show user avatar or icon

  // Hide loading screen after 600ms
  setTimeout(() => { ... }, 600);

  // Read URL hash and render the correct page
  routeFromHash(window.location.hash.replace('#', '') || 'home');

  // Listen for browser back/forward button navigation
  window.addEventListener('hashchange', () => { ... });

  // Navbar search: navigate to shop as user types
  $('#navSearch').addEventListener('input', ...);

  // Show/hide back-to-top button on scroll
  window.addEventListener('scroll', () => { ... });
});
```

`window.addEventListener('load')` fires **after** all JavaScript files are loaded and parsed, which is why all `renderXxx()` functions from other files are safely available at this point.

---

## 7. products.js — Shop & Product Pages

### renderHome()

Builds the home page in two phases:

**Phase 1 (immediate):** Renders the hero section and skeleton loading placeholders for categories and featured products.

**Phase 2 (async):** Calls `fetchCategories()` and `fetchProducts()` in parallel, then replaces the skeletons with real content.

Category cards store the category name in a `data-cat` attribute (not inline JavaScript) to safely handle category names with apostrophes like `"men's clothing"`.

### renderShop()

Renders the full shop page with:
- **Left sidebar:** category filter buttons, price range slider, promo banner
- **Right area:** search box, sort dropdown, product grid, pagination

**Important:** The shop page renders its layout HTML immediately (sync), then fetches categories/products async and populates the sidebar buttons. The product grid is rendered by `renderShopGrid()` which uses the current filter state.

### Shop Filter Functions

```javascript
setShopFilter('electronics') // Sets category filter, resets to page 1, re-renders grid
handleShopSearch('laptop')   // Sets search text, resets to page 1, re-renders grid
handleShopSort('price-asc')  // Sets sort order, re-renders grid
updatePriceFilter(500)       // Sets max price from slider, re-renders grid
```

### getFilteredProducts()

Applies all active filters to the products array and returns the filtered + sorted result:
1. Filter by category
2. Filter by search text (title match, case-insensitive)
3. Filter by max price
4. Sort by chosen order

### renderShopGrid()

Slices the filtered products for the current page and renders them as `productCardHTML()`. Also renders the pagination controls below the grid.

### productCardHTML(product)

The **main product card builder** — used in home featured section, shop grid, and search results.

```
┌─────────────────────┐
│  [badge] [♥ heart]  │ ← badges (New/Sale) + wishlist button
│  ┌─────────────┐    │
│  │   Product   │    │ ← product image
│  │    Image    │    │
│  └─────────────┘    │
│  Category name      │
│  Product title      │
│  ★★★★☆ (234)        │ ← star rating
│  $49.99  [Add]      │ ← price + add to cart button
└─────────────────────┘
```

- Cards with `id % 3 === 0` get a "New Arrival" badge
- Cards with `id % 5 === 0` get a "SALE -20%" badge and show original price
- Heart button is filled/active if product is already in wishlist
- `event.stopPropagation()` on the heart and cart buttons prevents the card click (navigate to detail page) from firing

### dealCardHTML(product)

Similar to `productCardHTML` but with a forced discount badge (20% or 30% depending on ID). Shows calculated original price.

### newArrivalCardHTML(product)

Similar to `productCardHTML` but always shows the "New Arrival" badge.

### renderDeals()

Shows products filtered by `id % 5 === 0 || id % 3 === 0`. Sets a countdown timer to midnight (end of day).

### startCountdown(endTime)

Runs `setInterval` every 1 second. Calculates hours/minutes/seconds remaining until `endTime` and updates the `#cdH`, `#cdM`, `#cdS` elements. Automatically stops if those elements are removed from the DOM (page changed).

### renderNewArrivals()

Shows only products where `id % 3 === 0` with the new arrivals banner.

---

## 8. product_show.js — Product Detail Page

### renderProductDetail(id)

1. Immediately shows a skeleton placeholder
2. Fetches products (or uses cached), finds the product by ID
3. Falls back to a direct API call if not in the cache (`/products/{id}`)
4. Renders full product detail layout with image, info, quantity selector, action buttons
5. Renders "Related Products" grid (same category, different ID)

### changeDetailQty(delta)

Called by the `+` / `−` buttons on the detail page. Adjusts the quantity input value, keeping it at minimum 1.

### addToCartFromDetail(product)

Reads the quantity input value and calls `addToCart(product, qty)`.

### toggleWishlistDetail(product, btn)

Calls the core `toggleWishlist()` function then immediately updates the button's text and icon to show the new state without re-rendering the whole page.

---

## 9. cart.js — Shopping Cart

### renderCartPage()

**If cart is empty:** Shows an empty state with a "Start Shopping" button.

**If cart has items:** Shows a two-column layout:

**Left column — Cart items:**
- Product image, title, category, line total
- Quantity controls: `-` button, number input, `+` button
- Remove button (trash icon)

**Right column — Order summary:**
- Subtotal
- Tax (10%)
- Total
- "Checkout" button → calls `checkout()` from `orders.js`
- "Continue Shopping" button

Quantity changes call `updateCartQty()` or `setCartQty()` from `app.js`, which then call `renderCartPage()` again to refresh the display.

---

## 10. orders.js — Checkout & Orders

### checkout()

1. Checks if user is logged in — if not, redirects to login
2. Creates an order object:
   ```javascript
   {
     id:        '#CM-4521',          // Random 4-digit number
     date:      'Jan 5, 2025',
     items:     [...state.cart],     // Copy of all cart items
     itemCount: 3,
     subtotal:  149.97,
     tax:       14.99,
     total:     164.96,
     status:    'Pending',
     customer:  'johndoe'           // From session
   }
   ```
3. Pushes the order to `state.orders` and saves to localStorage
4. Clears the cart
5. Opens the receipt modal

### showReceiptModal(order)

Opens a modal with a printable receipt showing:
- Order ID and date
- Table of items with quantities and prices
- Subtotal, tax, and total
- Print button (calls `window.print()`)
- Continue Shopping button

### renderOrdersPage()

Shows the user's order history (filtered to only their username, newest first). Each order card shows:
- Order ID and date
- First 3 items with images, names, quantities, prices
- Status badge (color-coded: Pending=orange, Shipped=blue, Delivered=green, Cancelled=red)
- Total and item count in the footer

### accountOrderRow(order)

A smaller order row format used inside the **Account page** order tab. Returns a single row with ID, date, item count, total, and status badge.

---

## 11. profile.js — Login, Register & Account

### renderLogin(tab)

If the user is already logged in, immediately redirects to home. Otherwise renders the auth page with the specified tab active (default: 'login').

### buildAuthPage(tab) / buildSignInForm() / buildRegisterForm()

These three functions build the HTML strings for the auth card. The card has two tabs: Sign In and Register. Switching tabs re-renders the entire card content via `switchLoginTab()`.

### togglePassVis(inputId, btn)

Toggles a password input between `type="password"` and `type="text"`, and updates the eye icon.

### checkPasswordStrength(value)

Scores the password on 5 criteria:
1. Length ≥ 6 characters
2. Length ≥ 10 characters
3. Has an uppercase letter
4. Has a number
5. Has a special character

Scores 0–5 map to: Too short → Weak → Fair → Good → Strong → Very Strong

Updates a visual progress bar with appropriate color.

### doRegister()

Validates all register fields, then:
- Blocks the reserved admin username `mor_2314`
- Checks for duplicate usernames in `cm_users`
- Saves the new user to `cm_users` in localStorage
- After 600ms (simulated delay): creates a session token, saves session, navigates home

### doLogin()

1. Checks `cm_users` (locally registered users) first — password compared directly
2. If not found locally: sends credentials to the Fake Store API
3. On success: saves session. If username is `mor_2314`, sets `isAdmin: true`
4. Updates the navbar user button

### renderAccount()

Requires login (redirects to login if not). Fetches profile data:
- For locally registered users: reads from `cm_users` localStorage
- For API users: fetches from `/users` endpoint

Builds a two-column layout:
- **Left sidebar:** avatar, username, member badge, navigation tabs, sign out button
- **Right area:** tab content rendered by `switchAccountTab()`

Uses `window._accountData` as a temporary data store shared between the initial render and tab switches.

### switchAccountTab(tab)

Renders the content for the active tab:

| Tab | Content |
|---|---|
| `overview` | 4 stat cards (orders, spent, pending, delivered) + recent 3 orders |
| `orders` | Full orders list using `accountOrderRow()` |
| `profile` | Personal info and shipping address in info groups |
| `security` | Password, 2FA, and active session management |

---

## 12. wishlist.js — Wishlist Page

### renderWishlist()

**If wishlist is empty:** Shows empty state with shopping prompt.

**If wishlist has items:** Shows a grid of `wishlistCardHTML()` cards with:
- "Add All to Cart" button — moves every item to cart
- "Clear All" button — shows confirm dialog then empties wishlist

### wishlistCardHTML(product)

Like a product card but simplified for the wishlist context:
- Heart button is always active (filled red) — clicking it removes the item
- Image links to product detail page
- "Move to Cart" button — calls `moveToCart()` which adds to cart AND removes from wishlist

### removeFromWishlistUI(id)

Removes the item from `state.wishlist`, then animates the card out (opacity + scale to 0 over 250ms) before re-rendering the page.

### addAllToCart()

Loops through every wishlist item, adds each to cart (incrementing quantity if already in cart), then clears the wishlist entirely.

### clearWishlist()

Shows a confirm dialog. On confirmation: empties `state.wishlist`, saves, and re-renders.

---

## 13. about.js — About Page

### renderAbout()

Renders a static page with:
- Hero header (eyebrow, title, subtitle)
- 2×2 grid of feature cards (Mission, Trust & Quality, Global Reach, 24/7 Support) with Font Awesome icons
- Stats row: 2M+ Customers, 50K+ Products, 50+ Countries, 99.8% Satisfaction

All content is static HTML — no API calls needed.

---

## 14. privacy.js — Privacy Policy Page

### renderPrivacy()

Renders a static prose page with:
- Last updated date
- Sections: Overview, Data We Collect, How We Use Your Data, Data Sharing, Your Rights, Cookies, Contact Us
- Each section has a Font Awesome icon as a visual marker
- A link to the contact page using `navigate('contact')`

---

## 15. contact.js — Contact Page

### renderContact()

Renders a two-column layout:
- **Left:** 4 contact info cards (Email, Phone, Headquarters, Live Chat)
- **Right:** Contact form with Name, Email, Subject (dropdown), Message

### submitContact()

Validates that name, email, and message are filled. On success: shows a success toast and clears the form fields. (No actual email is sent — this is a demo.)

---

## 16. dashboard.html — Admin Panel Layout

A completely separate HTML file for the admin panel. It has its own layout and does **not** share scripts with `index.html`.

### Layout Structure

```
┌──────────────────────────────────────────┐
│  LOADING SCREEN (hidden after init)      │
├──────────┬───────────────────────────────┤
│          │  TOP BAR (search, theme, user)│
│ SIDEBAR  ├───────────────────────────────┤
│          │                               │
│ - Dashboard │  #adminContent            │
│ - Orders │  (page content renders here) │
│ - Inventory │                           │
│ - Customers │                           │
│ - Analytics │                           │
│ - Settings  │                           │
│ - My Account│                           │
│          │                               │
└──────────┴───────────────────────────────┘
```

### Key Elements

| Element | ID / Class | Purpose |
|---|---|---|
| Sidebar | `#sidebar` | Collapsible navigation |
| Sidebar overlay | `#sidebarOverlay` | Dark backdrop for mobile sidebar |
| Admin content area | `#adminContent` | Where all admin pages render |
| Admin username display | `#adminUsername` | Shows logged-in admin's name |
| Admin avatar | `#adminAvatar` | Shows initials in navbar |

### Authentication Gate

When `dashboard.html` loads, `dashboard.js` immediately checks if the user is logged in AND is an admin. If not, it hides the admin layout and renders a full-screen login form overlay instead.

---

## 17. dashboard.js — Admin Panel Logic

### State Object

Similar to `app.js` state but for the admin context:

```javascript
const state = {
  products:    [],      // Product catalog
  categories:  [],      // Product categories
  users:       [],      // All users from API
  orders:      [...],   // All customer orders from localStorage
  session:     {...},   // Admin session
  settings:    {...},   // Theme and currency settings
  adminPage:   'dashboard', // Current admin page
  invPage:     1,       // Inventory pagination
  invSearch:   '',      // Inventory search text
  invFilter:   'all',   // Inventory category filter
  usersPage:   1,       // Customers pagination
  usersSearch: '',      // Customers search text
  ordersPage:  1,       // Orders pagination
};
```

### Dashboard Login Flow

```
dashboard.html loads
      ↓
init() runs
      ↓
isLoggedIn() && isAdmin() ?
   NO  → renderDashboardLogin()    ← Creates a full-screen login overlay
   YES → renderPage('dashboard')   ← Normal admin panel
```

`renderDashboardLogin()` creates a div and appends it to `<body>`, covering everything. On successful login (`doAdminLogin()`), `window.location.reload()` is called which re-runs init, this time passing the auth check.

### adminNavigate(page)

The admin router — equivalent to `navigate()` in the customer site:
1. Updates `state.adminPage`
2. Highlights the correct sidebar link
3. Updates the URL hash
4. Calls `renderPage(page)`
5. Closes the mobile sidebar overlay

### renderPage(page)

Switch statement dispatcher:

| Route | Function |
|---|---|
| `dashboard` | `renderOverview()` |
| `orders` | `renderOrders()` |
| `inventory` | `renderInventory()` |
| `customers` | `renderCustomers()` |
| `analytics` | `renderAnalytics()` |
| `settings` | `renderSettings()` |
| `profile` | `renderAdminProfile()` |

### renderOverview() — Dashboard Home

Shows 4 KPI stat cards:
- Total Products (from API)
- Total Orders (from localStorage)
- Total Revenue (sum of all order totals)
- Total Users (from API)

Also renders:
- A bar chart (Canvas API) showing orders by category
- A "Best Seller" card
- Recent orders table (last 5 orders)

### drawOrdersChart() — Canvas Bar Chart

Uses the HTML `<canvas>` element and the 2D drawing API to draw a custom bar chart from scratch. Steps:
1. Draw horizontal grid lines with value labels
2. For each category: calculate bar height relative to max value
3. Draw rounded bars with gradient fill (color → transparent)
4. Draw value labels above bars and category labels below

### drawRevenueChart() — Canvas Line Chart

Draws a revenue line chart with:
- 12 months of data (Jan–Dec)
- A filled gradient area below the line
- Data point dots
- Month labels on x-axis

### drawCategoryPieChart() — Canvas Pie Chart

Draws a pie chart with 4 slices (Electronics, Clothing, Jewelery, Other) and a legend on the right side.

### renderOrders() — Orders Management

Shows all orders in a table with:
- Order ID, customer (with avatar initials), date, items, total
- A `<select>` dropdown for each order's status

### updateOrderStatus(id, status, sel)

Updates the order status in `state.orders` and localStorage when the dropdown changes. Also changes the select element's CSS class for color-coded styling.

### renderInventory() — Product Catalog

Shows the product table with:
- Product image thumbnail, title, ID
- Category badge
- Price
- Stock status (simulated from `rating.count % 20`)
- Rating stars
- Edit and Delete action buttons

Supports live search and category filter.

### openAddProductModal() / saveNewProduct()

Opens a modal form. On save:
1. Sends a POST request to the Fake Store API (the API accepts it but doesn't persist it)
2. Manually adds the product to `state.products` so it appears immediately in the table

### openEditProductModal(id) / saveEditProduct(id)

Opens a pre-filled modal form for the product. On save:
1. Sends a PUT request to the API
2. Updates the product object in `state.products` in place

### deleteProduct(id, name)

Shows a confirm dialog. On confirmation:
1. Sends a DELETE request to the API
2. Removes the product from `state.products` using `.filter()`
3. Re-renders the inventory table

### renderCustomers() — User Directory

Fetches all users from the API and shows them in a table with name, email, phone, city. Includes a search filter and pagination.

### renderAnalytics()

Renders a two-chart layout: revenue line chart + category pie chart.

### renderSettings()

Shows three settings cards and a danger zone:
1. **Appearance** — Dark/light mode toggle switch
2. **Currency** — Button group for $, €, £
3. **Notifications** — Toggle switches (UI only, no backend)
4. **Danger Zone** — "Reset All Data" button (clears all localStorage)

### renderAdminProfile()

Fetches the admin's profile from the API user list. Shows:
- Profile card with avatar, name, username, role badge, contact info
- Stats row: products managed, total orders, total revenue
- Personal information grid
- Security section with Password, 2FA, and Sign Out options

### init() — Dashboard Initialization

Runs immediately as an IIFE (Immediately Invoked Function Expression):
1. Applies the saved theme
2. Checks auth — shows login screen if not authenticated
3. Sets admin username and avatar in the header
4. Reads URL hash to determine starting page
5. Sets up hash-change listener for browser navigation
6. Hides the loading screen

---

## 18. dashboard.css — Admin Panel Styles

Shares the same CSS variable system as `style.css`. Key unique components:

| Class | What it styles |
|---|---|
| `.admin-layout` | CSS grid: sidebar + main content area |
| `.sidebar` | Collapsible left navigation panel |
| `.sidebar-link` | Individual navigation item with active state |
| `.top-bar` | Fixed header with search, theme, user info |
| `.stats-grid` | 4-column KPI cards row |
| `.stat-card` | Individual KPI card with label, value, icon |
| `.chart-card` | Card wrapping a Canvas chart |
| `.table-card` | Card wrapping a data table |
| `.table-inner-header` | Search/filter controls above table |
| `.dash-grid` | Two-column grid (chart + best seller) |
| `.settings-grid` | Two-column settings cards grid |
| `.settings-card` | Individual settings section card |
| `.toggle-switch` | CSS-only toggle switch (checkbox styled) |
| `.currency-btn` | Currency selector button |
| `.status-select` | Colored order status dropdown |
| `.admin-profile-grid` | Two-column admin profile layout |
| `.admin-profile-card` | Left-side identity card |
| `.admin-info-grid` | Two-column info grid in profile |
| `.product-thumb` | 44×44px product image in inventory table |
| `.user-avatar-sm` | Small circular avatar in users table |
| `.action-btns` | Flex container for table action buttons |

---

## 19. Data Flow Diagram

```
User Interaction
      │
      ▼
onclick / oninput / onchange
      │
      ▼
JavaScript Function (in one of the JS files)
      │
      ├── Updates state object (e.g. state.cart, state.wishlist)
      │
      ├── Saves to localStorage (saveCart(), saveWishlist(), etc.)
      │
      ├── Makes API call (apiFetch) if needed
      │
      └── Calls render function → writes to #mainContent innerHTML
                │
                └── Also updates badges, buttons, etc.
```

**Example: User adds item to cart from shop page**

```
Click "Add" button on product card
      ↓
onclick → addToCart(product)         [app.js]
      ↓
state.cart.push({ ...product, qty:1 })
      ↓
saveCart()
  → localStorage.setItem('cm_cart', ...)
  → updateCartBadge()
      → updates all .cart-badge elements
      ↓
showToast("Item added to cart")
```

---

## 20. localStorage Keys Reference

| Key | Stores | Used By |
|---|---|---|
| `cm_cart` | Array of cart items | `app.js` (saveCart, updateCartBadge) |
| `cm_orders` | Array of placed orders | `orders.js` (checkout), `dashboard.js` |
| `cm_wishlist` | Array of saved products | `app.js` (saveWishlist, toggleWishlist) |
| `cm_session` | Session object `{ token, user, isAdmin }` | `app.js`, `dashboard.js` |
| `cm_settings` | Settings object `{ currency, theme }` | `app.js`, `dashboard.js` |
| `cm_users` | Array of locally registered users | `profile.js` (doRegister, doLogin) |

---

## 21. All Routes Reference

The customer site responds to these URL hashes:

| Hash / Route | Function Called | File |
|---|---|---|
| `#home` | `renderHome()` | products.js |
| `#shop` | `renderShop()` | products.js |
| `#product-{id}` | `renderProductDetail(id)` | product_show.js |
| `#cart` | `renderCartPage()` | cart.js |
| `#orders` | `renderOrdersPage()` | orders.js |
| `#login` | `renderLogin()` | profile.js |
| `#account` | `renderAccount()` | profile.js |
| `#wishlist` | `renderWishlist()` | wishlist.js |
| `#deals` | `renderDeals()` | products.js |
| `#new-arrivals` | `renderNewArrivals()` | products.js |
| `#about` | `renderAbout()` | about.js |
| `#privacy` | `renderPrivacy()` | privacy.js |
| `#contact` | `renderContact()` | contact.js |

The admin panel (dashboard.html) responds to these hashes:

| Hash | Function Called |
|---|---|
| `#dashboard` | `renderOverview()` |
| `#orders` | `renderOrders()` |
| `#inventory` | `renderInventory()` |
| `#customers` | `renderCustomers()` |
| `#analytics` | `renderAnalytics()` |
| `#settings` | `renderSettings()` |
| `#profile` | `renderAdminProfile()` |

---

## 22. API Reference

All API calls use the [Fake Store API](https://fakestoreapi.com). This is a free, public REST API for testing e-commerce apps.

| Endpoint | Method | Used For |
|---|---|---|
| `/products` | GET | Fetch all products |
| `/products/{id}` | GET | Fetch single product (fallback in detail page) |
| `/products/categories` | GET | Fetch all category names |
| `/products` | POST | Add product (dashboard — doesn't persist on server) |
| `/products/{id}` | PUT | Edit product (dashboard — doesn't persist on server) |
| `/products/{id}` | DELETE | Delete product (dashboard — doesn't persist on server) |
| `/users` | GET | Fetch all users (account page, customers page) |
| `/auth/login` | POST | Authenticate user, returns `{ token }` |

**Important note:** The Fake Store API is a demo API. POST, PUT, and DELETE requests return a success response but **do not actually change the data on the server**. The admin dashboard handles this by updating the local `state` object manually after each write operation.

**Admin credentials:**
- Username: `mor_2314`
- Password: `83r5^_`

Only this username gets `isAdmin: true` in the session. All other users are treated as regular customers.

---

*Documentation generated for CYBERMART project — Vanilla JS SPA, May 2026*
