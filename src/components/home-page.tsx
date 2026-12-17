"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

type ProductState = {
  name?: string;
  preview?: boolean;
  gateway?: boolean;
  enabled?: number;
  stock?: number;
  packs?: { key: string; name: string; price: number; stock: number; enabled: number }[];
};

export function HomePage() {
  const rootRef = useRef<HTMLElement>(null);
  const [product, setProduct] = useState<ProductState | null>(null);
  const [productState, setProductState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [feedbackState, setFeedbackState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [bagState, setBagState] = useState<"idle" | "adding" | "added" | "error">("idle");
  const [bagMessage, setBagMessage] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/product", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Product information is not available yet.");
        return response.json() as Promise<ProductState>;
      })
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setProductState("ready");
      })
      .catch(() => {
        if (active) setProductState("unavailable");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.05, smoothWheel: true, anchors: true });
    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);
    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 16, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.55,
            ease: "power2.out",
            scrollTrigger: { trigger: element, start: "top 88%", once: true }
          }
        );
      });
      gsap.fromTo(
        ".hero-floating-card",
        { y: 0 },
        { y: -7, duration: 4.2, ease: "sine.inOut", repeat: -1, yoyo: true }
      );
    }, root);

    return () => {
      context.revert();
      gsap.ticker.remove(ticker);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  async function addToBag() {
    setBagState("adding");
    setBagMessage("");
    try {
      const accountResponse = await fetch("/api/me", { cache: "no-store", credentials: "same-origin" });
      if (!accountResponse.ok) throw new Error("The shopping bag is temporarily unavailable.");
      const account = await accountResponse.json() as { user?: { id: number }; items?: { key: string; qty: number }[] };
      const current = Array.isArray(account.items) ? account.items : [];
      const next = current.map((item) => ({ ...item }));
      const existing = next.find((item) => item.key === "base");
      const nextQuantity = (existing?.qty || 0) + 1;
      if (nextQuantity > 20) throw new Error("The maximum quantity per order is 20.");
      if (productState !== "ready" || !product || product.enabled !== 1) {
        throw new Error("Product availability is not confirmed yet.");
      }
      if (nextQuantity > (product.stock ?? 0)) {
        throw new Error("The available stock has been reached.");
      }

      if (account.user) {
        if (existing) existing.qty = nextQuantity;
        else next.push({ key: "base", qty: 1 });
        const response = await fetch("/api/cart", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: next })
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Could not update your bag.");
      } else {
        let guestItems: { key: string; qty: number }[] = [];
        try {
          const saved = JSON.parse(localStorage.getItem("inj-guest-items") || "null");
          if (Array.isArray(saved)) guestItems = saved.filter((item) => item && typeof item.key === "string" && Number.isInteger(item.qty) && item.qty > 0);
          else {
            const legacyQuantity = Number(localStorage.getItem("inj-guest-cart") || 0);
            if (legacyQuantity > 0) guestItems = [{ key: "base", qty: Math.min(20, legacyQuantity) }];
          }
        } catch {
          guestItems = [];
        }
        const guestBase = guestItems.find((item) => item.key === "base");
        if (guestBase) guestBase.qty += 1;
        else guestItems.push({ key: "base", qty: 1 });
        if ((guestBase?.qty || 1) > 20) throw new Error("The maximum quantity per order is 20.");
        localStorage.setItem("inj-guest-items", JSON.stringify(guestItems));
        localStorage.removeItem("inj-guest-cart");
      }

      setBagState("added");
      setBagMessage("INJ Calcium Booster was added to your bag.");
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
      topic: "Review",
      message: String(form.get("message") || "").trim()
    };
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Your feedback could not be submitted.");
      setFeedbackState("sent");
      setFeedbackMessage("Thank you. Your feedback has been recorded in the current preview environment. Email notifications are not configured yet.");
      formElement.reset();
    } catch (error) {
      setFeedbackState("error");
      setFeedbackMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <main id="main" ref={rootRef} tabIndex={-1}>
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow"><span /> INJ HEALTH &amp; NUTRITION <span className="eyebrow-divider">/</span> VELLORE, INDIA</p>
            <h1>Everyday nutrition.<br /><em>A thoughtful choice.</em></h1>
            <p className="hero-lead">Get to know INJ Calcium Booster. Explore the product presentation, review the available information and make an informed decision.</p>
            <div className="hero-actions">
              <a href="/products/inj-calcium-booster" className="button button-dark">Explore the product <span aria-hidden="true">→</span></a>
              <a href="#why-inj" className="button button-outline">Why INJ?</a>
            </div>
            <div className="hero-note"><span className="status-dot" /> {productState === "ready" && product?.preview ? "Pre-launch product preview" : productState === "unavailable" ? "Product details are being updated" : "Loading current product information"}</div>
          </div>
          <div className="hero-art">
            <img className="hero-product-image" src="/images/hero-commercial-4k-poster.webp" alt="INJ Calcium Booster product presentation" fetchPriority="high" />
            <div className="hero-floating-card">
              <span className="floating-overline">INJ EXPORTS</span>
              <strong>Calcium Booster</strong>
              <small>Packaging preview · 250 g shown in artwork</small>
            </div>
            <div className="hero-side-note" aria-hidden="true"><span>01</span><i /> PRODUCT STORY</div>
          </div>
        </div>
      </section>

      <nav className="category-ribbon" aria-label="Explore homepage sections">
        <div className="container category-ribbon-inner">
          <span className="ribbon-label">DISCOVER</span>
          <a href="#product">The product</a>
          <a href="#why-inj">Why consider it?</a>
          <a href="#audiences">Adults 30+</a>
          <a href="#audiences">Women</a>
          <a href="#audiences">Sports &amp; active</a>
          <a href="#faqs">FAQs</a>
        </div>
      </nav>

      <section id="product" className="section-block product-section" data-reveal>
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow eyebrow-green"><span /> THE PRODUCT</p>
              <h2>Meet INJ Calcium Booster.</h2>
              <p className="section-intro">A closer look at the product, its presentation and the information to review before launch.</p>
            </div>
            <span className="section-index">01 / PRODUCT</span>
          </div>
          <div className="product-feature">
            <div className="product-image-panel">
              <span className="image-label">PACKAGING PREVIEW</span>
              <img src="/images/product-studio-light.webp" alt="INJ Calcium Booster jar packaging preview" loading="lazy" />
              <span className="product-image-caption">INJ · HEALTH &amp; NUTRITION</span>
            </div>
            <div className="product-copy">
              <p className="product-kicker">INJ CALCIUM BOOSTER</p>
              <h3>{product?.name || "INJ Calcium Booster"}</h3>
              <p className="product-description">A food-based nutrition powder presented in a convenient jar format. Review the approved ingredients, nutrition information, preparation directions and warnings before use.</p>
              <div className="product-facts">
                <div><span>Format</span><strong>Powder</strong></div>
                <div><span>Pack shown</span><strong>250 g</strong></div>
                <div><span>Purchase model</span><strong>One-time</strong></div>
              </div>
              <div className="product-availability">
                <span className={productState === "ready" && product?.preview ? "availability-dot preview" : "availability-dot"} />
                <div><strong>{productState === "ready" && product?.gateway ? "Order options available" : "Pre-launch preview"}</strong><small>{productState === "unavailable" ? "Live product data could not be loaded." : "Final price, label and fulfilment details are subject to approval."}</small></div>
              </div>
              <div className="product-actions">
                <button type="button" className="button button-dark" onClick={addToBag} disabled={bagState === "adding" || productState !== "ready" || !product || product.enabled !== 1 || (product.stock ?? 0) < 1}>{bagState === "adding" ? "Adding…" : "Add to bag"} <span aria-hidden="true">→</span></button>
                <a href="/products/inj-calcium-booster" className="button button-outline">View product details</a>
                <a href="/contact?topic=product" className="text-link">Ask the INJ team <span aria-hidden="true">↗</span></a>
              </div>
              {bagMessage && <p className={bagState === "error" ? "bag-message error" : "bag-message"} role="status">{bagMessage}</p>}
              <p className="fine-print">No subscriptions. Payments and deliveries are not enabled in this preview.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="why-inj" className="why-section" data-reveal>
        <div className="container why-grid">
          <div className="why-photo">
            <img src="https://images.pexels.com/photos/11459334/pexels-photo-11459334.jpeg?auto=compress&cs=tinysrgb&w=1100" alt="Family spending a relaxed moment together at home" loading="lazy" />
            <div className="photo-caption"><span>INJ HEALTH &amp; NUTRITION</span><strong>Understand the product before you choose.</strong></div>
          </div>
          <div className="why-copy">
            <p className="eyebrow eyebrow-green"><span /> WHY CONSIDER THIS PRODUCT?</p>
            <h2>Clear information.<br /><em>Confident choices.</em></h2>
            <p className="why-lead">Choosing a nutrition product should start with understanding what is in the pack and how it is intended to be used. Here is what to look for when reviewing INJ Calcium Booster.</p>
            <div className="why-points">
              <article><span>01</span><div><h3>Check the formulation</h3><p>Review the approved ingredient list and nutrition panel once the final label is available.</p></div></article>
              <article><span>02</span><div><h3>Understand the serving</h3><p>Follow the preparation and serving directions on the approved product label.</p></div></article>
              <article><span>03</span><div><h3>Choose what suits you</h3><p>Individual needs differ. Ask a qualified healthcare professional if you are unsure whether the product is appropriate for you.</p></div></article>
            </div>
            <a className="text-link" href="https://ods.od.nih.gov/factsheets/Calcium-Consumer/" target="_blank" rel="noreferrer">Read the NIH calcium information <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>

      <section id="audiences" className="section-block audience-section" data-reveal>
        <div className="container">
          <div className="section-heading audience-heading">
            <div>
              <p className="eyebrow eyebrow-green"><span /> WHO WE HAVE IN MIND</p>
              <h2>For different stages of an active life.</h2>
            </div>
            <p className="section-intro">These are the audiences INJ wants to speak to. They are not medical suitability claims; always review the final label and personal requirements.</p>
          </div>
          <div className="audience-grid">
            <article className="audience-card">
              <div className="audience-photo"><img src="https://images.pexels.com/photos/5798516/pexels-photo-5798516.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Adults spending time together at home" loading="lazy" /></div>
              <div className="audience-body"><span className="audience-tag">ADULTS 30+</span><h3>Everyday nutrition planning</h3><p>For adults reviewing their food choices and looking for clear information about nutrition products.</p><a href="/products/inj-calcium-booster">Explore product <span aria-hidden="true">→</span></a></div>
            </article>
            <article className="audience-card">
              <div className="audience-photo"><img src="https://images.pexels.com/photos/7897813/pexels-photo-7897813.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Woman enjoying a relaxed morning routine" loading="lazy" /></div>
              <div className="audience-body"><span className="audience-tag">WOMEN</span><h3>Nutrition through life stages</h3><p>For women comparing product information as routines and nutritional considerations change over time.</p><a href="/products/inj-calcium-booster">Explore product <span aria-hidden="true">→</span></a></div>
            </article>
            <article className="audience-card">
              <div className="audience-photo"><img src="https://images.pexels.com/photos/7903820/pexels-photo-7903820.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Person running outdoors" loading="lazy" /></div>
              <div className="audience-body"><span className="audience-tag">SPORTS &amp; ACTIVE LIFESTYLES</span><h3>Nutrition alongside movement</h3><p>For people who run, train or stay active and want to understand product details as part of their broader nutrition choices.</p><a href="/products/inj-calcium-booster">Explore product <span aria-hidden="true">→</span></a></div>
            </article>
          </div>
        </div>
      </section>

      <section className="information-band" data-reveal>
        <div className="container information-grid">
          <div><span>01</span><strong>Product information</strong><small>Details presented clearly</small></div>
          <div><span>02</span><strong>One-time purchase model</strong><small>No subscriptions</small></div>
          <div><span>03</span><strong>Customer enquiries</strong><small>Contact the INJ team</small></div>
          <div><span>04</span><strong>Launch updates</strong><small>Availability to be confirmed</small></div>
        </div>
      </section>

      <section className="feedback-section" data-reveal>
        <div className="container feedback-grid">
          <div className="feedback-copy">
            <p className="eyebrow eyebrow-light"><span /> CUSTOMER FEEDBACK</p>
            <h2>Your experience<br /><em>matters to us.</em></h2>
            <p>We want this section to feature real customer voices. Share a question, suggestion or product experience with the INJ team. Reviews will only be highlighted after they are checked and shared with permission.</p>
            <div className="feedback-trust"><span>NO FABRICATED RATINGS</span><span>REAL CUSTOMER VOICES ONLY</span></div>
          </div>
          <form className="feedback-form" onSubmit={submitFeedback}>
            <div className="form-heading"><span>SHARE YOUR THOUGHTS</span><p>Tell us what you would like the INJ team to know.</p></div>
            <div className="form-row">
              <label>Your name<input name="name" required maxLength={120} placeholder="Enter your name" /></label>
              <label>Email address<input name="email" type="email" required maxLength={254} placeholder="you@example.com" /></label>
            </div>
            <label>Your feedback<textarea name="message" required minLength={8} maxLength={1700} rows={4} placeholder="Write your question or experience here…" /></label>
            <button className="button button-dark feedback-submit" type="submit" disabled={feedbackState === "sending"}>{feedbackState === "sending" ? "Sending…" : "Submit feedback"} <span aria-hidden="true">→</span></button>
            {feedbackMessage && <p className={feedbackState === "error" ? "form-message error" : "form-message"} role="status">{feedbackMessage}</p>}
          </form>
        </div>
      </section>

      <section id="faqs" className="section-block faq-section" data-reveal>
        <div className="container faq-grid">
          <div><p className="eyebrow eyebrow-green"><span /> NEED TO KNOW</p><h2>Frequently asked<br /><em>questions.</em></h2><p className="section-intro">We will publish product-specific answers when the final label and launch information are approved.</p><a className="text-link" href="/faq">Visit all FAQs <span aria-hidden="true">→</span></a></div>
          <div className="faq-list">
            <details><summary>Is INJ Calcium Booster available to order now?</summary><p>The website is currently a pre-launch preview. Confirmed ordering, pricing and delivery information will be published when ready.</p></details>
            <details><summary>Where can I find the ingredient and nutrition details?</summary><p>The approved ingredient list, nutrition panel, preparation directions and warnings will be shown with the final product information.</p></details>
            <details><summary>Who should check with a healthcare professional before use?</summary><p>Anyone with a health condition, taking medication, pregnant or breastfeeding, or unsure about suitability should seek advice from a qualified healthcare professional.</p></details>
            <details><summary>Does INJ offer subscriptions?</summary><p>The approved business model is one-time purchases only. Subscriptions are not part of this project.</p></details>
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <div className="container closing-inner">
          <div><p className="eyebrow eyebrow-light"><span /> INJ EXPORTS</p><h2>Start with the details.</h2><p>Explore the product presentation or speak with the team before making a decision.</p></div>
          <div className="closing-actions"><a href="/products/inj-calcium-booster" className="button button-cream">View product <span aria-hidden="true">→</span></a><a href="/contact" className="button button-ghost">Contact INJ</a></div>
        </div>
      </section>
      <div className="mobile-sticky-buy">
        <div><strong>INJ Calcium Booster</strong><small>Pre-launch product preview</small></div>
        <button type="button" className="button button-dark" onClick={addToBag} disabled={bagState === "adding"}>{bagState === "adding" ? "Adding…" : "Add to bag"}</button>
      </div>
    </main>
  );
}
