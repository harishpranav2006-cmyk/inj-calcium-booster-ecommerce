"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Pack = { key: string; name: string; price: number; stock: number; enabled: number };
type ProductState = {
  name?: string; price?: number; stock?: number; enabled?: number;
  preview?: boolean; gateway?: boolean; packs?: Pack[];
};

const heroSlides = [
  {
    image: "/images/hero-commercial-4k-poster.webp",
    alt: "INJ Calcium Booster product presentation",
    eyebrow: "INJ HEALTH & NUTRITION",
    title: "A thoughtful addition to your everyday routine.",
    description: "Meet INJ Calcium Booster. Explore the product, review the available information and choose with confidence.",
    primary: "Explore the product",
    secondary: "Know more"
  },
  {
    image: "https://images.pexels.com/photos/11459334/pexels-photo-11459334.jpeg?auto=compress&cs=tinysrgb&w=1800",
    alt: "Family enjoying time together at home",
    eyebrow: "EVERYDAY WELLNESS",
    title: "Good choices start with clear information.",
    description: "Get to know INJ Calcium Booster, understand the product details and stay updated on launch availability.",
    primary: "Discover INJ",
    secondary: "Product details"
  }
];

const categories = [
  {
    title: "Adults 30+",
    description: "Explore everyday nutrition information",
    image: "https://images.pexels.com/photos/6803754/pexels-photo-6803754.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Milk and nuts arranged on a table",
    href: "#product"
  },
  {
    title: "Sports & active",
    description: "Nutrition alongside movement",
    image: "https://images.pexels.com/photos/8939956/pexels-photo-8939956.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Senior couple doing yoga outdoors",
    href: "#product-info"
  },
  {
    title: "Women",
    description: "Explore nutrition information",
    image: "https://images.pexels.com/photos/7897813/pexels-photo-7897813.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Woman enjoying a calm morning routine",
    href: "#product-info"
  },
  {
    title: "Calcium & bone",
    description: "Understand calcium nutrition",
    image: "https://images.pexels.com/photos/5798516/pexels-photo-5798516.jpeg?auto=compress&cs=tinysrgb&w=800",
    alt: "Family spending time together",
    href: "#faqs"
  }
];

function formatPrice(value?: number) {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return "Price to be confirmed";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value / 100);
}

export function HomePage() {
  const [product, setProduct] = useState<ProductState | null>(null);
  const [productState, setProductState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [selectedPackKey, setSelectedPackKey] = useState("base");
  const [bagState, setBagState] = useState<"idle" | "adding" | "added" | "error">("idle");
  const [bagMessage, setBagMessage] = useState("");
  const [heroSlide, setHeroSlide] = useState(0);
  const [feedbackState, setFeedbackState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedbackMessage, setFeedbackMessage] = useState("");

  const availablePacks = useMemo(
    () => (product?.packs || []).filter((pack) => Number(pack.enabled) === 1),
    [product]
  );
  const selectedPack = availablePacks.find((pack) => pack.key === selectedPackKey) || availablePacks[0];

  useEffect(() => {
    let active = true;
    fetch("/api/product", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Product information is not available.");
        return response.json() as Promise<ProductState>;
      })
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setProductState("ready");
        const firstAvailable = (data.packs || []).find((pack) => Number(pack.enabled) === 1);
        if (firstAvailable) setSelectedPackKey(firstAvailable.key);
      })
      .catch(() => {
        if (active) setProductState("unavailable");
      });
    return () => { active = false; };
  }, []);

  async function addToBag(packKey = selectedPack?.key || "base") {
    const pack = availablePacks.find((item) => item.key === packKey);
    if (productState !== "ready" || !product || Number(product.enabled) !== 1 || !pack) {
      setBagState("error");
      setBagMessage("This pack is not available to add right now.");
      return;
    }

    setBagState("adding");
    setBagMessage("");
    try {
      const accountResponse = await fetch("/api/me", { cache: "no-store", credentials: "same-origin" });
      if (!accountResponse.ok) throw new Error("The shopping bag is temporarily unavailable.");
      const account = await accountResponse.json() as {
        user?: { id: number };
        items?: { key: string; qty: number }[];
      };

      let currentItems = Array.isArray(account.items) ? account.items.map((item) => ({ ...item })) : [];
      if (!account.user) {
        try {
          const saved = JSON.parse(localStorage.getItem("inj-guest-items") || "null");
          if (Array.isArray(saved)) {
            currentItems = saved.filter((item) =>
              item && typeof item.key === "string" && Number.isInteger(item.qty) && item.qty > 0
            );
          } else {
            const legacyQty = Number(localStorage.getItem("inj-guest-cart") || 0);
            if (legacyQty > 0) currentItems = [{ key: "base", qty: Math.min(20, legacyQty) }];
          }
        } catch {
          currentItems = [];
        }
      }

      const existing = currentItems.find((item) => item.key === pack.key);
      const nextQuantity = (existing?.qty || 0) + 1;
      if (nextQuantity > 20) throw new Error("The maximum quantity per order is 20.");
      if (nextQuantity > pack.stock) throw new Error("The available stock for this pack has been reached.");

      if (account.user) {
        if (existing) existing.qty = nextQuantity;
        else currentItems.push({ key: pack.key, qty: 1 });
        const response = await fetch("/api/cart", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: currentItems })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not update your bag.");
      } else {
        if (existing) existing.qty = nextQuantity;
        else currentItems.push({ key: pack.key, qty: 1 });
        localStorage.setItem("inj-guest-items", JSON.stringify(currentItems));
        localStorage.removeItem("inj-guest-cart");
      }

      setBagState("added");
      setBagMessage(pack.name + " added to your bag.");
      window.dispatchEvent(new Event("inj-cart-change"));
    } catch (error) {
      setBagState("error");
      setBagMessage(error instanceof Error ? error.message : "Could not add this item to your bag.");
    }
  }

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedbackState("sending");
    setFeedbackMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const payload = {
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
      division: "Calcium Booster",
      topic: "Product feedback",
      message: String(form.get("message") || "").trim()
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your message could not be submitted.");
      setFeedbackState("sent");
      setFeedbackMessage("Thank you. Your message has been recorded in the current preview environment.");
      formElement.reset();
    } catch (error) {
      setFeedbackState("error");
      setFeedbackMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  const activeHero = heroSlides[heroSlide];
  const productAvailable = productState === "ready" && Number(product?.enabled) === 1 && !!selectedPack && selectedPack.stock > 0;

  return (
    <main id="main" className="store-home">
      <section className="recommended-strip">
        <div className="container recommended-inner">
          <div className="recommended-heading">
            <span className="section-kicker">A GOOD PLACE TO START</span>
            <strong>Recommended for you</strong>
          </div>
          <a className="recommended-product" href="#product">
            <img src="/images/product-light.webp" alt="INJ Calcium Booster product pack" width="62" height="62" />
            <span><strong>INJ Calcium Booster</strong><small>Explore product details and pack options</small></span>
            <span className="recommended-arrow" aria-hidden="true">↗</span>
          </a>
          <div className="recommended-note">
            <span className="status-dot" />
            <span>{productState === "ready" && product?.preview ? "Pre-launch preview" : "Product launch information"}</span>
          </div>
        </div>
      </section>

      <section className="trending-searches" aria-label="Trending searches">
        <div className="container trending-inner">
          <strong>Trending searches</strong>
          <div className="trending-links">
            <a href="#product">Calcium Booster</a>
            <a href="#categories">Adults 30+</a>
            <a href="#categories">Women</a>
            <a href="#categories">Sports &amp; Active</a>
            <a href="#product-info">Product information</a>
            <a href="#faqs">FAQs</a>
          </div>
        </div>
      </section>

      <section className="container hero-carousel" aria-label="INJ featured promotions">
        <img className="hero-slide-image" src={activeHero.image} alt={activeHero.alt} fetchPriority="high" />
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="hero-copy">
            <p className="hero-eyebrow"><span /> {activeHero.eyebrow}</p>
            <h1>{activeHero.title}</h1>
            <p className="hero-description">{activeHero.description}</p>
            <div className="hero-buttons">
              <a className="button button-dark" href="#product">{activeHero.primary} <span aria-hidden="true">→</span></a>
              <a className="hero-text-link" href="#product-info">{activeHero.secondary} <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
        <div className="hero-carousel-controls">
          <button type="button" aria-label="Previous banner" onClick={() => setHeroSlide((current) => (current + heroSlides.length - 1) % heroSlides.length)}>‹</button>
          <div className="hero-dots" aria-label="Choose banner">
            {heroSlides.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                className={index === heroSlide ? "active" : ""}
                aria-label={"Show banner " + (index + 1)}
                aria-pressed={index === heroSlide}
                onClick={() => setHeroSlide(index)}
              />
            ))}
          </div>
          <button type="button" aria-label="Next banner" onClick={() => setHeroSlide((current) => (current + 1) % heroSlides.length)}>›</button>
        </div>
        <span className="hero-count">0{heroSlide + 1} / 0{heroSlides.length}</span>
      </section>

      <section className="container section-block category-section" id="categories">
        <div className="section-heading">
          <div><span className="section-kicker">EXPLORE INJ</span><h2>Shop by categories</h2></div>
          <a className="view-all-link" href="#product-info">View product information <span aria-hidden="true">→</span></a>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <a className="category-card" href={category.href} key={category.title}>
              <div className="category-image"><img src={category.image} alt={category.alt} loading="lazy" decoding="async" /></div>
              <div className="category-card-copy">
                <strong>{category.title}</strong>
                <span>{category.description}</span>
                <i aria-hidden="true">↗</i>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="product-shelf-section" id="product">
        <div className="container section-block product-shelf">
          <div className="section-heading">
            <div><span className="section-kicker">INJ HEALTH & NUTRITION</span><h2>Our featured product</h2><p>One product. Clear information. A simple way to explore.</p></div>
            <span className="shelf-index">01 / 01</span>
          </div>

          <div className="featured-product-layout">
            <div className="featured-product-image">
              <span className="product-image-tag">INJ CALCIUM BOOSTER</span>
              <img src="/images/product-studio-light.webp" alt="INJ Calcium Booster jar packaging" loading="lazy" />
              <span className="image-footnote">Product artwork shown for reference</span>
            </div>
            <div className="featured-product-detail">
              <div className="product-card-topline"><span>FEATURED PRODUCT</span><span className="availability-label"><i className={productAvailable ? "available" : ""} />{productAvailable ? "Available" : "Launch preview"}</span></div>
              <h3>{product?.name || "INJ Calcium Booster"}</h3>
              <p className="featured-description">Review the approved ingredient list, nutrition panel, serving directions and product warnings before use. Final label and launch information will be displayed here.</p>

              <div className="pack-selection">
                <div className="pack-selection-heading"><strong>Select a pack</strong><span>{availablePacks.length ? availablePacks.length + " option" + (availablePacks.length === 1 ? "" : "s") : "Details to be confirmed"}</span></div>
                {availablePacks.length > 0 ? (
                  <div className="pack-options">
                    {availablePacks.map((pack) => (
                      <button
                        key={pack.key}
                        type="button"
                        className={pack.key === selectedPack?.key ? "pack-option selected" : "pack-option"}
                        onClick={() => { setSelectedPackKey(pack.key); setBagState("idle"); setBagMessage(""); }}
                        aria-pressed={pack.key === selectedPack?.key}
                      >
                        <span>{pack.name}</span>
                        <strong>{formatPrice(pack.price)}</strong>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="pack-unavailable">Pack options are being updated. Please check again later.</p>
                )}
              </div>

              <div className="featured-price-row">
                <div><small>Current price</small><strong>{formatPrice(selectedPack?.price)}</strong></div>
                <div><small>Purchase type</small><strong>One-time purchase</strong></div>
              </div>
              <div className="featured-actions">
                <button className="button button-dark" type="button" onClick={() => void addToBag()} disabled={bagState === "adding" || !productAvailable}>
                  {bagState === "adding" ? "Adding…" : "Add to bag"} <span aria-hidden="true">→</span>
                </button>
                <a className="button button-light" href="/products/inj-calcium-booster">View details</a>
              </div>
              {bagMessage && <p className={bagState === "error" ? "bag-message error" : "bag-message"} role="status">{bagMessage}</p>}
              <p className="product-terms">No subscriptions. Online payment and delivery options are shown only when launch settings are confirmed.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="container section-block product-info-section" id="product-info">
        <div className="product-info-photo">
          <img src="https://images.pexels.com/photos/6803754/pexels-photo-6803754.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="Milk and nuts arranged as part of an everyday nutrition scene" loading="lazy" decoding="async" />
          <div className="photo-caption"><span>INJ CALCIUM BOOSTER</span><strong>Understand what you choose.</strong></div>
        </div>
        <div className="product-info-copy">
          <span className="section-kicker">KNOW BEFORE YOU CHOOSE</span>
          <h2>Why consider INJ Calcium Booster?</h2>
          <p>Before choosing a nutrition product, review the final ingredient list, calcium quantity, nutrition panel, serving size, directions and warnings. Individual needs vary, so speak with a qualified healthcare professional when you are unsure whether a product is appropriate for you.</p>
          <div className="info-links">
            <a href="/products/inj-calcium-booster"><span>01</span><strong>Ingredients & nutrition</strong><i>↗</i></a>
            <a href="/products/inj-calcium-booster"><span>02</span><strong>Pack details & directions</strong><i>↗</i></a>
            <a href="/faq"><span>03</span><strong>Questions & answers</strong><i>↗</i></a>
          </div>
          <a className="view-all-link" href="https://ods.od.nih.gov/factsheets/Calcium-Consumer/" target="_blank" rel="noreferrer">Read the NIH calcium information <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <section className="concern-section">
        <div className="container section-block">
          <div className="section-heading">
            <div><span className="section-kicker">FIND WHAT YOU NEED</span><h2>Explore by interest</h2></div>
            <a className="view-all-link" href="/faq">Visit FAQs <span aria-hidden="true">→</span></a>
          </div>
          <div className="concern-grid">
            <a href="#product"><span>01</span><strong>Product overview</strong><i>↗</i></a>
            <a href="#product-info"><span>02</span><strong>Nutrition information</strong><i>↗</i></a>
            <a href="/faq"><span>03</span><strong>How to use & FAQs</strong><i>↗</i></a>
            <a href="/contact"><span>04</span><strong>Ask the INJ team</strong><i>↗</i></a>
          </div>
        </div>
      </section>

      <section className="service-strip">
        <div className="container service-grid">
          <div><span className="service-icon">01</span><div><strong>Clear product details</strong><small>Information in one place</small></div></div>
          <div><span className="service-icon">02</span><div><strong>One-time purchase</strong><small>No recurring subscriptions</small></div></div>
          <div><span className="service-icon">03</span><div><strong>Guest or account shopping</strong><small>Choose how to use the store</small></div></div>
          <div><span className="service-icon">04</span><div><strong>Customer enquiries</strong><small>Contact the INJ team</small></div></div>
        </div>
      </section>

      <section className="feedback-section">
        <div className="container feedback-grid">
          <div className="feedback-copy">
            <span className="section-kicker section-kicker-light">CUSTOMER FEEDBACK</span>
            <h2>We’re listening.</h2>
            <p>Share a question, suggestion or product experience with the INJ team. Feedback is collected as an enquiry; it is not displayed as a public review automatically.</p>
            <span className="feedback-note">REAL CUSTOMER VOICES ONLY · NO FABRICATED RATINGS</span>
          </div>
          <form className="feedback-form" onSubmit={submitFeedback}>
            <div className="form-row">
              <label>Your name<input name="name" required maxLength={120} placeholder="Enter your name" /></label>
              <label>Email address<input name="email" type="email" required maxLength={254} placeholder="you@example.com" /></label>
            </div>
            <label>Your message<textarea name="message" required minLength={8} maxLength={1700} rows={4} placeholder="Write your message here…" /></label>
            <button className="button button-dark" type="submit" disabled={feedbackState === "sending"}>{feedbackState === "sending" ? "Sending…" : "Send message"} <span aria-hidden="true">→</span></button>
            {feedbackMessage && <p className={feedbackState === "error" ? "form-message error" : "form-message"} role="status">{feedbackMessage}</p>}
          </form>
        </div>
      </section>

      <section className="container section-block faq-section" id="faqs">
        <div className="section-heading">
          <div><span className="section-kicker">NEED TO KNOW</span><h2>Frequently asked questions</h2></div>
          <a className="view-all-link" href="/faq">View all FAQs <span aria-hidden="true">→</span></a>
        </div>
        <div className="faq-list">
          <details><summary>Is INJ Calcium Booster available to order now?</summary><p>The website is currently a pre-launch preview. Confirmed ordering, pricing and delivery information will be shown when launch settings are approved.</p></details>
          <details><summary>Where can I find the ingredients and nutrition details?</summary><p>The approved ingredient list, nutrition panel, serving size, preparation directions and warnings will be published with the final product information.</p></details>
          <details><summary>Does INJ offer subscriptions?</summary><p>No. The approved purchase model is one-time orders only. Subscriptions are not part of this project.</p></details>
          <details><summary>Can I order as a guest?</summary><p>The store is designed to support guest shopping as well as customer accounts. Account and order features will depend on the final production setup.</p></details>
        </div>
      </section>

      <section className="closing-banner">
        <div className="container closing-inner">
          <div><span className="section-kicker section-kicker-light">INJ EXPORTS</span><h2>Explore INJ Calcium Booster.</h2><p>Review the product details or send your question to the team.</p></div>
          <div className="closing-actions"><a href="#product" className="button button-cream">Shop the product <span aria-hidden="true">→</span></a><a href="/contact" className="button button-ghost">Contact INJ</a></div>
        </div>
      </section>

      <div className="mobile-sticky-buy">
        <div><strong>INJ Calcium Booster</strong><small>{formatPrice(selectedPack?.price)}</small></div>
        <button className="button button-dark" type="button" onClick={() => void addToBag()} disabled={bagState === "adding" || !productAvailable}>{bagState === "adding" ? "Adding…" : "Add to bag"}</button>
      </div>
    </main>
  );
}
