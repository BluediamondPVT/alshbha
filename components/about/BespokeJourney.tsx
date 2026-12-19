import React from "react";

export default function BespokeJourney() {
  return (
    <section
      style={{
        padding: "80px 0",
        backgroundColor: "#FAF8F5",
        borderTop: "1px solid rgba(181, 132, 40, 0.15)",
        borderBottom: "1px solid rgba(181, 132, 40, 0.15)",
      }}
    >
      <div className="container">
        <div className="flat-title text-center mb-5">
          <div className="alsh-editorial-tag justify-content-center">
            <span className="tag-dot" />
            <span className="tag-text">HOW WE WORK</span>
            <span className="tag-dot" />
          </div>
          <h2
            className="title fw-6"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontSize: "clamp(26px, 3.5vw, 40px)",
              marginBottom: "12px",
            }}
          >
            The Bespoke Couture Journey
          </h2>
          <p
            className="sub-title text_black-2"
            style={{ maxWidth: "600px", margin: "0 auto", fontSize: "15px" }}
          >
            Four seamless steps from personal styling consultation to your grand celebration unveiling.
          </p>
        </div>
        <div className="row g-4">
          <div className="col-lg-3 col-sm-6">
            <div className="alsh-process-step">
              <div className="alsh-step-badge">01</div>
              <h4 className="alsh-step-title">Style Consultation</h4>
              <p className="alsh-step-desc">
                Direct 1-on-1 consultation with our senior designers to explore wedding themes, palette
                preferences, and custom silhouettes.
              </p>
            </div>
          </div>
          <div className="col-lg-3 col-sm-6">
            <div className="alsh-process-step">
              <div className="alsh-step-badge">02</div>
              <h4 className="alsh-step-title">Artisan Karigari</h4>
              <p className="alsh-step-desc">
                Master artisans hand-trace royal motifs and meticulously hand-embroider every metallic
                filament onto handwoven fabric.
              </p>
            </div>
          </div>
          <div className="col-lg-3 col-sm-6">
            <div className="alsh-process-step">
              <div className="alsh-step-badge">03</div>
              <h4 className="alsh-step-title">Bespoke Fitting</h4>
              <p className="alsh-step-desc">
                Precision cutting and tailored anatomical canvas construction to ensure the silhouette drapes
                like a sculpted second skin.
              </p>
            </div>
          </div>
          <div className="col-lg-3 col-sm-6">
            <div className="alsh-process-step">
              <div className="alsh-step-badge">04</div>
              <h4 className="alsh-step-title">The Grand Unveiling</h4>
              <p className="alsh-step-desc">
                Your complete ensemble, accessorized with coordinated safa, matching stole, and velvet mojaris,
                delivered in royal bespoke packaging.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
