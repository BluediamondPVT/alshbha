import React from "react";
import Link from "next/link";
import Image from "next/image";
import { WHATSAPP_PHONE } from "@/lib/cartStore";

export default function HeritageSection() {
  return (
    <section
      className="flat-spacing-23 flat-image-text-section"
      style={{ paddingTop: "80px", paddingBottom: "70px" }}
    >
      <div className="container">
        <div className="tf-grid-layout md-col-2 tf-img-with-text style-4 align-items-center">
          <div
            className="tf-image-wrap"
            style={{
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 16px 40px rgba(23, 21, 19, 0.12)",
              border: "1px solid rgba(181, 132, 40, 0.25)",
              position: "relative",
            }}
          >
            <Image
              className="w-100"
              src="/sherwani/download (5).jpg"
              alt="Handcrafted Heritage Sherwani"
              width={600}
              height={520}
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{
                width: "100%",
                height: "520px",
                objectFit: "cover",
                objectPosition: "top center",
                borderRadius: "12px",
                display: "block",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: "20px",
                left: "20px",
                background: "rgba(18, 16, 14, 0.88)",
                backdropFilter: "blur(10px)",
                padding: "8px 18px",
                borderLeft: "3px solid #B58428",
                borderRadius: "2px",
              }}
            >
              <span
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "13px",
                  fontStyle: "italic",
                  color: "#DFC287",
                  letterSpacing: "0.5px",
                }}
              >
                Bespoke Handcrafted Zardozi
              </span>
            </div>
          </div>
          <div className="tf-content-wrap px-0 d-flex justify-content-center w-100">
            <div style={{ maxWidth: "500px" }}>
              <div className="alsh-editorial-tag">
                <span className="tag-dot" />
                <span className="tag-text">ATELIER PROVENANCE</span>
              </div>
              <h2 className="alsh-editorial-title">Generational Craftsmanship &amp; Imperial Heritage</h2>
              <p className="alsh-editorial-desc">
                Founded with a deep reverence for royal Indian sartorial traditions,{" "}
                <strong>Alsh Designer</strong> revives the majestic grandeur of princely courts. Every bespoke
                creation is crafted under the watchful eye of our master karigars — combining antique zardozi
                bullion wire, fine resham threadwork, and hand-stitched dabka on pure Banarasi brocades and
                plush Italian velvets.
              </p>
              <div className="alsh-editorial-quote">
                &ldquo;We don&apos;t merely tailor garments; we curate heirloom masterpieces that preserve generational
                pride for your grandest celebrations.&rdquo;
              </div>
              <div className="alsh-editorial-actions d-flex align-items-center gap-3">
                <a
                  href={`https://wa.me/${WHATSAPP_PHONE}?text=Hello%2C%20I%20would%20like%20to%20consult%20with%20the%20Alsh%20Designer%20team`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tf-btn btn-fill radius-3 animate-hover-btn"
                  style={{
                    backgroundColor: "#171513",
                    borderColor: "#171513",
                    padding: "12px 28px",
                    fontSize: "12px",
                    letterSpacing: "1.5px",
                    textTransform: "uppercase",
                  }}
                >
                  <span>Consult With Designer</span>
                </a>
                <Link
                  href="/collections/mens-wear"
                  className="tf-btn btn-line"
                  style={{ fontSize: "13px", fontWeight: 600 }}
                >
                  <span>Explore Mens Wear</span>
                  <i className="icon icon-arrow1-top-left" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
