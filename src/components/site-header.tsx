"use client";

import { useEffect } from "react";
import type { FormEvent, MouseEvent } from "react";

function createMenuLink(href: string, label: string): HTMLAnchorElement {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  return link;
}

export function SiteHeader() {
  useEffect(() => {
    let active = true;

    const updateHeader = async () => {
      const label = document.getElementById("accountLabel");
      const menu = document.getElementById("accountMenu");
      const count = document.getElementById("bagCount");
      if (!label || !menu || !count) return;

      let account: {
        user?: { name?: string; displayName?: string };
        items?: { qty: number }[] | null;
        cart?: number | null;
      } | null = null;
      try {
        const response = await fetch("/api/me", { cache: "no-store", credentials: "same-origin" });
        if (response.ok) account = await response.json();
      } catch {
        account = null;
      }
      if (!active) return;

      const user = account?.user;
      label.textContent = user ? "Hi, " + (user.displayName || user.name || "there") : "Account";
      menu.replaceChildren();

      if (user) {
        menu.append(
          createMenuLink("/account/dashboard", "My account"),
          createMenuLink("/account/orders", "My orders"),
          createMenuLink("/account/addresses", "Addresses"),
          createMenuLink("/account/security", "Security")
        );
        const logout = document.createElement("button");
        logout.type = "button";
        logout.textContent = "Sign out";
        logout.addEventListener("click", async () => {
          await fetch("/api/logout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}"
          });
          window.location.assign("/");
        });
        menu.append(logout);
      } else {
        menu.append(
          createMenuLink("/login", "Sign in"),
          createMenuLink("/register", "Create an account")
        );
      }

      let guestCount = 0;
      try {
        const items = JSON.parse(localStorage.getItem("inj-guest-items") || "null");
        guestCount = Array.isArray(items)
          ? items.reduce((total: number, item: { qty?: number }) => total + (Number(item.qty) || 0), 0)
          : Number(localStorage.getItem("inj-guest-cart") || 0);
      } catch {
        guestCount = 0;
      }
      const memberCount = Array.isArray(account?.items)
        ? account.items.reduce((total, item) => total + (Number(item.qty) || 0), 0)
        : Number(account?.cart || 0);
      count.textContent = String(user ? memberCount : guestCount);
    };

    void updateHeader();
    const refresh = () => void updateHeader();
    window.addEventListener("storage", refresh);
    window.addEventListener("inj-cart-change", refresh);
    return () => {
      active = false;
      window.removeEventListener("storage", refresh);
      window.removeEventListener("inj-cart-change", refresh);
    };
  }, []);

  const toggleMenu = (event: MouseEvent<HTMLButtonElement>) => {
    const nav = document.getElementById("nav");
    const open = nav?.classList.toggle("open") ?? false;
    event.currentTarget.setAttribute("aria-expanded", String(open));
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const query = String(form.get("q") || "").trim();
    if (!query) {
      window.location.assign("/products/inj-calcium-booster");
      return;
    }
    window.location.assign("/products/inj-calcium-booster?q=" + encodeURIComponent(query));
  };

  return (
    <>
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <span className="announcement-mark" aria-hidden="true">✦</span>
          <p>INJ Calcium Booster · Product preview and launch updates</p>
          <a href="/products/inj-calcium-booster">Explore product <span aria-hidden="true">→</span></a>
        </div>
      </div>

      <header className="site-header">
        <div className="container header-main">
          <a href="/" data-hard-nav="true" className="brand" aria-label="INJ Exports home">
            <img src="/images/logo.webp" alt="INJ Exports" width="46" height="46" />
            <span className="brand-name">INJ EXPORTS<small>HEALTH &amp; NUTRITION</small></span>
          </a>

          <form className="site-search" onSubmit={submitSearch} role="search">
            <input name="q" type="search" placeholder="Search products, ingredients, FAQs…" aria-label="Search INJ" />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
            </button>
          </form>

          <div className="header-actions">
            <details className="account-menu">
              <summary className="account-trigger" aria-label="Account menu">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4" /><path d="M4 21v-1.5a8 8 0 0 1 16 0V21" /></svg>
                <span id="accountLabel">Account</span>
              </summary>
              <div id="accountMenu" className="account-dropdown" />
            </details>
            <a className="cart-link bag" href="/cart" aria-label="Open shopping bag">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16l1 14H3L4 7zM8 9V5a4 4 0 0 1 8 0v4" /></svg>
              <span className="cart-label">Bag</span>
              <span className="cart-count" id="bagCount">0</span>
            </a>
          </div>
        </div>

        <div className="container nav-row">
          <button id="menu" className="mobile-menu" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="nav" onClick={toggleMenu}>
            <span /><span /><span />
          </button>
          <nav id="nav" className="main-nav" aria-label="Main navigation">
            <a id="customerOrdersNav" href="/account/orders" hidden>My Orders</a>
            <a href="/" data-hard-nav="true">Home</a>
            <a href="/products/inj-calcium-booster">Calcium Booster</a>
            <a href="/divisions">Our Divisions</a>
            <a href="/about">About INJ</a>
            <a href="/faq">FAQs</a>
            <a href="/contact">Contact</a>
          </nav>
          <span className="nav-note">One-time purchase · No subscriptions</span>
        </div>
      </header>
    </>
  );
}
