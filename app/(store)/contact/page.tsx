"use client";

import React, { useState } from "react";
import { WHATSAPP_PHONE, WHATSAPP_DISPLAY } from "@/lib/cartStore";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    // Persist lead to DB if a valid 10+ digit phone is provided
    const cleanDigits = formData.phone.replace(/\D/g, "");
    if (cleanDigits.length >= 10) {
      try {
        await fetch("/api/popup/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: formData.phone.trim(),
            source: "contact_page",
          }),
        });
      } catch {
        // Non-blocking: still proceed to WhatsApp concierge
      }
    }

    // Direct inquiry to WhatsApp as well for seamless instant royal client service
    const text = `*New Contact Inquiry - Alsh Designer*\n*Name:* ${formData.name}\n*Email:* ${formData.email}${formData.phone ? `\n*Phone:* ${formData.phone}` : ""}\n*Message:* ${formData.message}`;
    const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
    window.open(waUrl, "_blank");

    setSubmitted(true);
  };

  return (
    <div className="alsh-contact-page">
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">Contact Us</div>
        </div>
      </div>

      {/* map */}
      <div className="w-100">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3771.8687791873133!2d72.8310603!3d18.9372132!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7d1de083c65c9%3A0xb35e16f73cbe1a5c!2sBespoke%20Luxury%20Menswear!5e0!3m2!1sen!2sin!4v1719221598456!5m2!1sen!2sin"
          width="100%"
          height="520"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>

      {/* form */}
      <section className="flat-spacing-21">
        <div className="container">
          <div className="tf-grid-layout gap30 lg-col-2">
            <div className="tf-content-left">
              <h5 className="mb_20">Visit Our Flagship Atelier</h5>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Address</strong>
                </p>
                <p>Alsh Designer Bespoke Studio, MG Road, Mumbai 400001, Maharashtra, India</p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Direct WhatsApp &amp; Concierge</strong>
                </p>
                <p>
                  <a href={`https://wa.me/${WHATSAPP_PHONE}`} target="_blank" rel="noopener noreferrer">
                    {WHATSAPP_DISPLAY}
                  </a>
                </p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Email</strong>
                </p>
                <p>bespoke@alshdesigner.com</p>
              </div>
              <div className="mb_36">
                <p className="mb_15">
                  <strong>Atelier Hours</strong>
                </p>
                <p className="mb_15">Private Groom Styling Sessions &amp; Fittings:</p>
                <p>Monday &ndash; Sunday: 11:00 AM &ndash; 8:30 PM (By Appointment)</p>
              </div>
              <div>
                <ul className="tf-social-icon d-flex gap-20 style-default">
                  <li>
                    <a
                      href="https://www.instagram.com/alsh_designer/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="box-icon link round social-instagram border-line-black"
                      aria-label="Instagram"
                    >
                      <i className="icon fs-14 icon-instagram" />
                    </a>
                  </li>
                  <li>
                    <a
                      href={`https://wa.me/${WHATSAPP_PHONE}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="box-icon link round border-line-black"
                      aria-label="WhatsApp Concierge"
                    >
                      <i className="icon fs-14 icon-phone" />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="tf-content-right">
              <h5 className="mb_20">Get in Touch</h5>
              <p className="mb_24">
                Schedule a bespoke groom styling consultation or inquire about personalized royal measurements.
              </p>
              {submitted ? (
                <div
                  style={{
                    padding: "24px",
                    background: "#FAF8F5",
                    border: "1px solid #B58428",
                    borderRadius: "8px",
                  }}
                >
                  <h6 style={{ color: "#B58428", marginBottom: "8px" }}>Inquiry Received!</h6>
                  <p style={{ margin: 0, fontSize: "14px" }}>
                    Thank you, {formData.name}. Our royal bespoke stylist has been notified and will reach out to you
                    momentarily.
                  </p>
                </div>
              ) : (
                <form className="form-contact" id="contactform" onSubmit={handleSubmit}>
                  <div className="d-flex gap-15 mb_15">
                    <fieldset className="w-100">
                      <input
                        type="text"
                        name="name"
                        id="name"
                        required
                        placeholder="Your Name *"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </fieldset>
                    <fieldset className="w-100">
                      <input
                        type="email"
                        name="email"
                        id="email"
                        required
                        placeholder="Email Address *"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </fieldset>
                  </div>
                  <div className="mb_15">
                    <fieldset className="w-100">
                      <input
                        type="tel"
                        name="phone"
                        id="phone"
                        placeholder="WhatsApp / Mobile Number (Optional)"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </fieldset>
                  </div>
                  <div className="mb_15">
                    <textarea
                      placeholder="Tell us about your wedding celebration, outfit requirements, or event date *"
                      name="message"
                      id="message"
                      required
                      cols={30}
                      rows={8}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>
                  <div className="send-wrap">
                    <button
                      type="submit"
                      className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
                    >
                      Send Message &bull; WhatsApp Concierge
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
