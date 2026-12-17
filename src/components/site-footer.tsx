export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <a href="/" data-hard-nav="true" aria-label="INJ Exports home">
            <img src="/images/logo.webp" alt="INJ Exports" width="56" height="56" />
          </a>
          <p className="footer-brand-title">Building health.<br />Creating possibilities.</p>
          <p className="footer-muted">INJ Exports · Vellore, Tamil Nadu, India</p>
        </div>
        <div>
          <h3>Explore</h3>
          <a href="/products/inj-calcium-booster">Calcium Booster</a>
          <a href="/about">About INJ</a>
          <a href="/faq">Frequently asked questions</a>
          <a href="/contact">Contact</a>
        </div>
        <div>
          <h3>Customer care</h3>
          <a href="/login">My account</a>
          <a href="/account/orders">Order history</a>
          <a href="/policies">Launch information</a>
          <a href="/contact?topic=product">Product enquiry</a>
        </div>
        <div className="footer-contact">
          <h3>Get in touch</h3>
          <p>Questions about the product or its launch?</p>
          <a className="footer-contact-link" href="/contact">Send an enquiry <span aria-hidden="true">↗</span></a>
          <p className="footer-muted">Support channels and delivery details will be published when confirmed.</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} INJ Exports. All rights reserved.</span>
        <span>One-time purchase model · No subscriptions</span>
      </div>
    </footer>
  );
}
