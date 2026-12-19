import React from "react";
import Image from "next/image";

export default function AboutHero() {
  return (
    <section className="alsh-about-hero position-relative">
      <div className="alsh-about-hero-media">
        <Image
          src="/images/slider/about-hero-banner.jpg"
          alt="Alsh Designer Royal Indian Menswear & Bespoke Groom Atelier"
          className="alsh-about-hero-img"
          fill
          priority
          sizes="100vw"
          style={{ objectFit: "cover" }}
        />
        <div className="alsh-about-hero-overlay" />
      </div>
      <div className="container position-relative">
        <div className="alsh-about-hero-content text-center">
          <div className="alsh-about-badge">
            <span className="badge-icon">✦</span>
            <span className="badge-text">ESTD 2026 &bull; ROYAL BESPOKE ATELIER</span>
            <span className="badge-icon">✦</span>
          </div>
          <h1 className="alsh-about-title">
            The Art of Royal Indian Menswear <br />
            <span className="alsh-title-italic">&amp; Heirloom Groom Couture</span>
          </h1>
          <div className="alsh-gold-separator" />
          <p className="alsh-about-desc">
            Masterfully tailored for royalty. Each creation combines imperial zardozi, hand-stitched
            bullion gold filament, and antique motifs on premium Italian suiting and pure handwoven
            Banarasi silks.
          </p>
          <div className="alsh-hero-stats">
            <div className="stat-item">
              <span className="stat-num">180+</span>
              <span className="stat-label">Hours of Hand Embroidery</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-num">100%</span>
              <span className="stat-label">Pure Banarasi Silks &amp; Italian Velvets</span>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <span className="stat-num">5,000+</span>
              <span className="stat-label">Royal Grooms Dressed</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
