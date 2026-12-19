import React from "react";
import Link from "next/link";
import Image from "next/image";

export default function PhilosophySection() {
  return (
    <section
      className="flat-spacing-15"
      style={{ paddingTop: "50px", paddingBottom: "80px", backgroundColor: "#FAF8F5" }}
    >
      <div className="container">
        <div className="tf-grid-layout md-col-2 tf-img-with-text style-4 align-items-center">
          <div className="tf-content-wrap px-0 d-flex justify-content-center w-100">
            <div style={{ maxWidth: "500px" }}>
              <div className="alsh-editorial-tag">
                <span className="tag-dot" />
                <span className="tag-text">OUR SARTORIAL PHILOSOPHY</span>
              </div>
              <h2 className="alsh-editorial-title">The Perfect Harmony of Majesty &amp; Modern Comfort</h2>
              <p className="alsh-editorial-desc">
                We believe every groom deserves an ensemble that commands reverence without compromising
                ease of movement. Each sherwani, tuxedo, and Indo-Western silhouette features our
                proprietary anatomical canvas construction — delivering structured shoulder cuts, sculpted
                waistlines, and supreme breathability.
              </p>
              <div className="alsh-editorial-quote">
                &ldquo;From royal palace weddings in Udaipur to sophisticated black-tie receptions, our couture elevates
                your presence with unmatched distinction.&rdquo;
              </div>
              <div className="alsh-editorial-actions">
                <Link
                  href="/collections/tuxedo-sets"
                  className="tf-btn btn-fill radius-3 animate-hover-btn"
                  style={{
                    backgroundColor: "#B58428",
                    borderColor: "#B58428",
                    padding: "12px 28px",
                    fontSize: "12px",
                    letterSpacing: "1.5px",
                    textTransform: "uppercase",
                    color: "#fff",
                  }}
                >
                  <span>View Tuxedos &amp; Suits</span>
                </Link>
              </div>
            </div>
          </div>
          <div className="grid-img-group" style={{ position: "relative", minHeight: "500px" }}>
            <div
              className="tf-image-wrap box-img item-1"
              style={{
                position: "absolute",
                left: 0,
                top: "12%",
                width: "52%",
                zIndex: 2,
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 18px 45px rgba(23, 21, 19, 0.22)",
                border: "3px solid #FFFFFF",
              }}
            >
              <div className="img-style" style={{ borderRadius: "9px", overflow: "hidden" }}>
                <Image
                  src="/images/products/suit-stacked/suit-embroidery-zoom.jpg"
                  alt="Handcrafted Zardozi Embroidery Detail"
                  width={360}
                  height={320}
                  sizes="(max-width: 768px) 50vw, 320px"
                  style={{ width: "100%", height: "320px", objectFit: "cover", display: "block" }}
                />
              </div>
            </div>
            <div
              className="tf-image-wrap box-img item-2"
              style={{
                marginLeft: "auto",
                width: "82%",
                borderRadius: "12px",
                overflow: "hidden",
                boxShadow: "0 14px 38px rgba(23, 21, 19, 0.12)",
                border: "1px solid rgba(181, 132, 40, 0.2)",
              }}
            >
              <div className="img-style" style={{ borderRadius: "12px", overflow: "hidden" }}>
                <Image
                  src="/sherwani/1cc33a52b45138170c9c0773092d12be.jpg"
                  alt="Bespoke Groom Couture Model"
                  width={500}
                  height={490}
                  sizes="(max-width: 768px) 82vw, 480px"
                  style={{
                    width: "100%",
                    height: "490px",
                    objectFit: "cover",
                    objectPosition: "top center",
                    display: "block",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
