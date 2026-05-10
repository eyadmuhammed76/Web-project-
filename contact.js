// ===== CONTACT PAGE =====
function renderContact() {
  $('#mainContent').innerHTML = `
    <div class="static-page-wrap">
      <div class="static-hero">
        <div class="static-eyebrow">GET IN TOUCH</div>
        <h1 class="static-title">Contact Us</h1>
        <p class="static-lead">We're here to help — reach out anytime.</p>
      </div>
      <div class="static-content">
        <div class="contact-grid">
          <div class="contact-info">
            <div class="contact-item">
              <div class="contact-item-icon"><i class="fas fa-envelope"></i></div>
              <div>
                <div class="contact-item-label">Email Support</div>
                <div class="contact-item-value">support@cybermart.com</div>
                <div class="contact-item-note">Response within 24 hours</div>
              </div>
            </div>
            <div class="contact-item">
              <div class="contact-item-icon"><i class="fas fa-phone"></i></div>
              <div>
                <div class="contact-item-label">Phone</div>
                <div class="contact-item-value">+1 (800) 555-CYBER</div>
                <div class="contact-item-note">Mon – Fri, 9am – 6pm EST</div>
              </div>
            </div>
            <div class="contact-item">
              <div class="contact-item-icon"><i class="fas fa-location-dot"></i></div>
              <div>
                <div class="contact-item-label">Headquarters</div>
                <div class="contact-item-value">42 Tech Boulevard</div>
                <div class="contact-item-note">San Francisco, CA 94102</div>
              </div>
            </div>
            <div class="contact-item">
              <div class="contact-item-icon"><i class="fas fa-comments"></i></div>
              <div>
                <div class="contact-item-label">Live Chat</div>
                <div class="contact-item-value">Available on site</div>
                <div class="contact-item-note">24/7 automated + human support</div>
              </div>
            </div>
          </div>
          <div class="contact-form-card">
            <h3>Send a Message</h3>
            <div class="form-group">
              <label class="form-label">Your Name</label>
              <input type="text" class="form-control" id="contactName" placeholder="John Doe" />
            </div>
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input type="email" class="form-control" id="contactEmail" placeholder="john@example.com" />
            </div>
            <div class="form-group">
              <label class="form-label">Subject</label>
              <select class="form-control" id="contactSubject">
                <option>Order Issue</option>
                <option>Return &amp; Refund</option>
                <option>Product Question</option>
                <option>Account Help</option>
                <option>Other</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Message</label>
              <textarea class="form-control" id="contactMsg" rows="4"
                placeholder="Describe your issue or question…"></textarea>
            </div>
            <button class="btn btn-primary"
              style="width:100%;justify-content:center;padding:0.9rem;margin-top:0.5rem"
              onclick="submitContact()">
              <i class="fas fa-paper-plane"></i> Send Message
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

function submitContact() {
  const name  = $('#contactName')?.value.trim();
  const email = $('#contactEmail')?.value.trim();
  const msg   = $('#contactMsg')?.value.trim();
  if (!name || !email || !msg) { showToast('Please fill in all required fields', 'warning'); return; }
  showToast("Message sent! We'll get back to you within 24 hours.");
  $('#contactName').value  = '';
  $('#contactEmail').value = '';
  $('#contactMsg').value   = '';
}
