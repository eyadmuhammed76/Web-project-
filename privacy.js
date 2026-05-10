// ===== PRIVACY PAGE =====
function renderPrivacy() {
  $('#mainContent').innerHTML = `
    <div class="static-page-wrap">
      <div class="static-hero">
        <div class="static-eyebrow">LEGAL</div>
        <h1 class="static-title">Privacy Policy</h1>
        <p class="static-lead">Last updated: January 1, 2025</p>
      </div>
      <div class="static-content">
        <div class="static-prose">
          <h2><i class="fas fa-circle-info"></i> Overview</h2>
          <p>At CYBERMART, we take your privacy seriously. This policy explains what data we collect, how we use it, and the rights you have regarding your personal information.</p>

          <h2><i class="fas fa-database"></i> Data We Collect</h2>
          <p>We collect information you provide directly to us when creating an account, placing an order, or contacting support. This may include your name, email address, shipping address, and payment details.</p>
          <p>We also collect usage data automatically — such as pages visited, device type, and browsing patterns — to improve your shopping experience.</p>

          <h2><i class="fas fa-lock"></i> How We Use Your Data</h2>
          <ul class="static-list">
            <li><i class="fas fa-check"></i> Processing and fulfilling your orders</li>
            <li><i class="fas fa-check"></i> Sending order confirmations and shipping updates</li>
            <li><i class="fas fa-check"></i> Improving our website and product recommendations</li>
            <li><i class="fas fa-check"></i> Preventing fraud and ensuring account security</li>
            <li><i class="fas fa-check"></i> Sending promotional emails (only with your consent)</li>
          </ul>

          <h2><i class="fas fa-share-nodes"></i> Data Sharing</h2>
          <p>We never sell your personal data. We may share data with trusted third-party service providers (payment processors, shipping carriers) solely to fulfill your orders. All partners are contractually bound to protect your information.</p>

          <h2><i class="fas fa-user-shield"></i> Your Rights</h2>
          <p>You have the right to access, correct, or delete your personal data at any time. You may also opt out of marketing communications by clicking "Unsubscribe" in any email or contacting our support team.</p>

          <h2><i class="fas fa-cookie-bite"></i> Cookies</h2>
          <p>We use cookies to keep you logged in, remember cart contents, and analyze traffic. You can disable cookies in your browser settings, though this may affect site functionality.</p>

          <h2><i class="fas fa-envelope"></i> Contact Us</h2>
          <p>For privacy-related questions, contact us at <strong>privacy@cybermart.com</strong> or visit our
            <a onclick="navigate('contact')" style="color:var(--accent);cursor:pointer">Contact page</a>.
          </p>
        </div>
      </div>
    </div>`;
}
