"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { WHATSAPP_PHONE } from "@/lib/cartStore";

export default function Footer() {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <footer id="footer" className="footer md-pb-70">
      <div className="footer-wrap">
        <div className="footer-body">
          <div className="container">
            <div className="row">
              {/* Brand Information & Socials */}
              <div className="col-xl-3 col-md-6 col-12">
                <div className="footer-infor">
                  <div className="footer-logo">
                    <Link href="/">
                      <Image
                        src="/images/logo.png"
                        alt="Alsh Designer Menswear"
                        width={190}
                        height={65}
                        style={{ height: "65px", width: "auto", maxWidth: "none", objectFit: "contain" }}
                      />
                    </Link>
                  </div>
                  <ul>
                    <li>
                      <p>
                        <strong>Atelier:</strong> MG Road, Kala Ghoda, Mumbai 400001, Maharashtra, India
                      </p>
                    </li>
                    <li>
                      <p>
                        Email:{" "}
                        <a href="mailto:bespoke@alshdesigner.com" className="link">
                          bespoke@alshdesigner.com
                        </a>
                      </p>
                    </li>
                    <li>
                      <p>
                        Concierge:{" "}
                        <a
                          href={`https://wa.me/${WHATSAPP_PHONE}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link"
                          style={{ color: "#25D366", fontWeight: 600 }}
                        >
                          <i className="icon icon-chat me-1" /> WhatsApp Assistant
                        </a>
                      </p>
                    </li>
                  </ul>
                  <Link href="/contact" className="tf-btn btn-line">
                    Get directions <i className="icon icon-arrow1-top-left" />
                  </Link>
                  <ul className="tf-social-icon d-flex gap-10">
                    <li>
                      <a href="#" className="box-icon w_34 round social-facebook social-line">
                        <i className="icon fs-14 icon-fb" />
                      </a>
                    </li>
                    <li>
                      <a href="#" className="box-icon w_34 round social-twiter social-line">
                        <i className="icon fs-12 icon-Icon-x" />
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://www.instagram.com/alsh_designer/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="box-icon w_34 round social-instagram social-line"
                        aria-label="Instagram"
                      >
                        <i className="icon fs-14 icon-instagram" />
                      </a>
                    </li>
                    <li>
                      <a href="#" className="box-icon w_34 round social-tiktok social-line">
                        <i className="icon fs-14 icon-tiktok" />
                      </a>
                    </li>
                    <li>
                      <a href="#" className="box-icon w_34 round social-pinterest social-line">
                        <i className="icon fs-14 icon-pinterest-1" />
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Mens Wear Category Column */}
              <div className={`col-xl-3 col-md-6 col-12 footer-col-block ${openSection === "menswear" ? "open" : ""}`}>
                <div className="footer-heading footer-heading-desktop">
                  <h6>Mens Wear</h6>
                </div>
                <div
                  className="footer-heading footer-heading-moblie"
                  onClick={() => toggleSection("menswear")}
                  role="button"
                  tabIndex={0}
                >
                  <h6>Mens Wear</h6>
                </div>
                <ul
                  className="footer-menu-list tf-collapse-content"
                  style={{ display: openSection === "menswear" ? "block" : undefined }}
                >
                  <li>
                    <Link href="/collections/mens-wear" className="footer-menu_item">
                      All Mens Wear
                    </Link>
                  </li>
                  <li>
                    <Link href="/collections/sherwani" className="footer-menu_item">
                      Sherwani
                    </Link>
                  </li>
                  <li>
                    <Link href="/collections/indo-western" className="footer-menu_item">
                      Indo Western
                    </Link>
                  </li>
                  <li>
                    <Link href="/collections/tuxedo-sets" className="footer-menu_item">
                      Tuxedo Sets
                    </Link>
                  </li>
                  <li>
                    <Link href="/collections/bandi-sets" className="footer-menu_item">
                      Bandi Sets
                    </Link>
                  </li>
                  <li>
                    <Link href="/collections/suits-blazers" className="footer-menu_item">
                      Suits &amp; Blazers
                    </Link>
                  </li>
                  <li>
                    <Link href="/collections/sale" className="footer-menu_item">
                      Hot Sale 🔥
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Quick Links Column */}
              <div className={`col-xl-3 col-md-6 col-12 footer-col-block ${openSection === "quicklinks" ? "open" : ""}`}>
                <div className="footer-heading footer-heading-desktop">
                  <h6>Quick Links</h6>
                </div>
                <div
                  className="footer-heading footer-heading-moblie"
                  onClick={() => toggleSection("quicklinks")}
                  role="button"
                  tabIndex={0}
                >
                  <h6>Quick Links</h6>
                </div>
                <ul
                  className="footer-menu-list tf-collapse-content"
                  style={{ display: openSection === "quicklinks" ? "block" : undefined }}
                >
                  <li>
                    <Link href="/" className="footer-menu_item">
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="footer-menu_item">
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link href="/our-store" className="footer-menu_item">
                      Visit Our Store
                    </Link>
                  </li>
                  <li>
                    <Link href="/contact" className="footer-menu_item">
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <Link href="/faq" className="footer-menu_item">
                      FAQ’s
                    </Link>
                  </li>
                  <li>
                    <Link href="/wishlist" className="footer-menu_item">
                      My Wishlist
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy-policy" className="footer-menu_item">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link href="/delivery-return" className="footer-menu_item">
                      Returns + Exchanges
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms-conditions" className="footer-menu_item">
                      Terms &amp; Conditions
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Newsletter Signup Column */}
              <div className={`col-xl-3 col-md-6 col-12 footer-col-block ${openSection === "newsletter" ? "open" : ""}`}>
                <div className="footer-newsletter">
                  <div className="footer-heading footer-heading-desktop">
                    <h6>Sign Up for Email</h6>
                  </div>
                  <div
                    className="footer-heading footer-heading-moblie"
                    onClick={() => toggleSection("newsletter")}
                    role="button"
                    tabIndex={0}
                  >
                    <h6>Sign Up for Email</h6>
                  </div>
                  <div
                    className="tf-collapse-content"
                    style={{ display: openSection === "newsletter" ? "block" : undefined }}
                  >
                    <div className="footer-menu_item">
                      Sign up to get first dibs on new arrivals, sales, exclusive couture edits and runway collections!
                    </div>
                    {subscribed ? (
                      <div
                        className="p-3 mt-2 rounded"
                        style={{
                          backgroundColor: "#f9f6f0",
                          border: "1px solid #d4af37",
                          color: "#171513",
                          fontSize: "13px",
                        }}
                      >
                        👑 <strong>Welcome to Royal Atelier!</strong> Thank you for subscribing to our couture edits.
                      </div>
                    ) : (
                      <form className="form-newsletter" onSubmit={handleNewsletterSubmit}>
                        <div id="subscribe-content">
                          <fieldset className="email">
                            <input
                              type="email"
                              name="email-form"
                              placeholder="Enter your email...."
                              aria-required="true"
                              required
                              value={newsletterEmail}
                              onChange={(e) => setNewsletterEmail(e.target.value)}
                            />
                          </fieldset>
                          <div className="button-submit">
                            <button
                              className="tf-btn btn-sm radius-3 btn-fill btn-icon animate-hover-btn"
                              type="submit"
                            >
                              Subscribe <i className="icon icon-arrow1-top-left" />
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom">
          <div className="container">
            <div className="row">
              <div className="col-12">
                <div className="footer-bottom-wrap d-flex gap-20 flex-wrap justify-content-center align-items-center text-center">
                  <div className="footer-menu_item">© 2026 Alsh Designer Menswear. All Rights Reserved.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
