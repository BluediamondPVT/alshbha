import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { WHATSAPP_PHONE, WHATSAPP_DISPLAY } from "@/lib/cartStore";

export const metadata: Metadata = {
  title: "Visit Our Boutiques & Showrooms | Alsh Designer Menswear",
  description:
    "Experience royal bespoke tailoring firsthand. Visit our flagship ateliers in Mumbai, New Delhi, and Dubai for personalized groom consultations and master measurements.",
};

export default function OurStorePage() {
  return (
    <div className="alsh-our-store-page">
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">Our Boutiques &amp; Showrooms</div>
        </div>
      </div>

      {/* Store 1 - Mumbai */}
      <section className="flat-spacing-16">
        <div className="container">
          <div className="tf-grid-layout md-col-2 align-items-center">
            <div className="tf-ourstore-img" style={{ borderRadius: "12px", overflow: "hidden" }}>
              <Image
                src="/images/shop/store/ourstore2.png"
                alt="Alsh Designer Mumbai Atelier"
                width={700}
                height={460}
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ width: "100%", height: "460px", objectFit: "cover", display: "block" }}
              />
            </div>
            <div className="tf-ourstore-content">
              <h5 className="mb_24" style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px" }}>
                Alsh Designer &bull; Mumbai Flagship
              </h5>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Address</strong>
                </p>
                <p>Bespoke Flagship Studio, MG Road, Kala Ghoda, Mumbai, Maharashtra 400001, India</p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Phone / WhatsApp Concierge</strong>
                </p>
                <p>{WHATSAPP_DISPLAY}</p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Email</strong>
                </p>
                <p>mumbai@alshdesigner.com</p>
              </div>
              <div className="mb_36">
                <p className="mb_15">
                  <strong>Atelier Hours</strong>
                </p>
                <p className="mb_15">Every day: 11:00 AM &ndash; 8:30 PM</p>
                <p>(Private Groom Styling &amp; Trial Sessions by Appointment)</p>
              </div>
              <div className="mb_30">
                <ul className="tf-social-icon d-flex gap-15 style-default">
                  <li>
                    <a
                      href="https://www.instagram.com/alsh_designer/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="box-icon link round social-instagram border-line-black"
                      aria-label="Instagram"
                    >
                      <i className="icon fs-16 icon-instagram" />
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
                      <i className="icon fs-16 icon-phone" />
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <Link href="/contact" className="tf-btn btn-outline-dark radius-3">
                  <span>Book Appointment &amp; Directions</span>
                  <i className="icon icon-arrow-right" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Store 2 - Delhi */}
      <section className="flat-spacing-10" style={{ backgroundColor: "#FAF8F5" }}>
        <div className="container">
          <div className="tf-grid-layout md-col-2 align-items-center">
            <div className="tf-ourstore-content pl-124">
              <h5 className="mb_24" style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px" }}>
                Alsh Designer &bull; New Delhi Atelier
              </h5>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Address</strong>
                </p>
                <p>Emporio Pavilion, Mehrauli Heritage Corridor, New Delhi 110030, India</p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Phone / WhatsApp Concierge</strong>
                </p>
                <p>{WHATSAPP_DISPLAY}</p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Email</strong>
                </p>
                <p>delhi@alshdesigner.com</p>
              </div>
              <div className="mb_36">
                <p className="mb_15">
                  <strong>Atelier Hours</strong>
                </p>
                <p className="mb_15">Every day: 11:00 AM &ndash; 8:00 PM</p>
                <p>(Bespoke Wedding Collection Showcase)</p>
              </div>
              <div className="mb_30">
                <ul className="tf-social-icon d-flex gap-15 style-default">
                  <li>
                    <a
                      href="https://www.instagram.com/alsh_designer/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="box-icon link round social-instagram border-line-black"
                      aria-label="Instagram"
                    >
                      <i className="icon fs-16 icon-instagram" />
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
                      <i className="icon fs-16 icon-phone" />
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <Link href="/contact" className="tf-btn btn-outline-dark radius-3">
                  <span>Book Appointment &amp; Directions</span>
                  <i className="icon icon-arrow-right" />
                </Link>
              </div>
            </div>
            <div className="tf-ourstore-img" style={{ borderRadius: "12px", overflow: "hidden" }}>
              <Image
                src="/images/shop/store/ourstore4.png"
                alt="Alsh Designer Delhi Atelier"
                width={700}
                height={460}
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ width: "100%", height: "460px", objectFit: "cover", display: "block" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Store 3 - Dubai */}
      <section className="flat-spacing-15">
        <div className="container">
          <div className="tf-grid-layout md-col-2 align-items-center">
            <div className="tf-ourstore-img" style={{ borderRadius: "12px", overflow: "hidden" }}>
              <Image
                src="/images/shop/store/ourstore3.png"
                alt="Alsh Designer Dubai Showroom"
                width={700}
                height={460}
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ width: "100%", height: "460px", objectFit: "cover", display: "block" }}
              />
            </div>
            <div className="tf-ourstore-content">
              <h5 className="mb_24" style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px" }}>
                Alsh Designer &bull; Dubai Lounge
              </h5>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Address</strong>
                </p>
                <p>Villa 14, Jumeirah Beach Road, Dubai, United Arab Emirates</p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Phone / WhatsApp Concierge</strong>
                </p>
                <p>+971 4 123 4567 / {WHATSAPP_DISPLAY}</p>
              </div>
              <div className="mb_20">
                <p className="mb_15">
                  <strong>Email</strong>
                </p>
                <p>dubai@alshdesigner.com</p>
              </div>
              <div className="mb_36">
                <p className="mb_15">
                  <strong>Atelier Hours</strong>
                </p>
                <p className="mb_15">Sunday &ndash; Friday: 12:00 PM &ndash; 9:00 PM</p>
                <p>(Destination Wedding Consultations by Appointment)</p>
              </div>
              <div className="mb_30">
                <ul className="tf-social-icon d-flex gap-15 style-default">
                  <li>
                    <a
                      href="https://www.instagram.com/alsh_designer/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="box-icon link round social-instagram border-line-black"
                      aria-label="Instagram"
                    >
                      <i className="icon fs-16 icon-instagram" />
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
                      <i className="icon fs-16 icon-phone" />
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <Link href="/contact" className="tf-btn btn-outline-dark radius-3">
                  <span>Book Appointment &amp; Directions</span>
                  <i className="icon icon-arrow-right" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
