import React from "react";

export default function HallmarksGrid() {
  return (
    <section style={{ padding: "85px 0", backgroundColor: "#FFFFFF" }}>
      <div className="container">
        <div className="flat-title text-center mb-5">
          <div className="alsh-editorial-tag justify-content-center">
            <span className="tag-dot" />
            <span className="tag-text">ATELIER STANDARDS</span>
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
            The Hallmarks of Regal Distinction
          </h2>
          <p
            className="sub-title text_black-2"
            style={{ maxWidth: "620px", margin: "0 auto", fontSize: "15px" }}
          >
            Every garment created in our atelier adheres to non-negotiable standards of imperial
            craftsmanship, pure fabrics, and personalized precision.
          </p>
        </div>
        <div className="row g-4">
          <div className="col-lg-4 col-md-6">
            <div className="alsh-hallmark-card">
              <div className="alsh-hallmark-icon">
                <i className="icon-materials" />
              </div>
              <h3 className="alsh-hallmark-title">Pure Silks &amp; Italian Velvets</h3>
              <p className="alsh-hallmark-desc">
                Sourced directly from heritage weaving centers across Banaras, Chanderi, and Biella,
                Italy — delivering lustrous natural drape, rich breathability, and authentic heirloom comfort.
              </p>
            </div>
          </div>
          <div className="col-lg-4 col-md-6">
            <div className="alsh-hallmark-card">
              <div className="alsh-hallmark-icon">
                <i className="icon-design" />
              </div>
              <h3 className="alsh-hallmark-title">Artisanal Zardozi Craft</h3>
              <p className="alsh-hallmark-desc">
                Over 180+ hours of painstaking hand embroidery per piece. Generational master karigars
                hand-stitch gold bullion wire, antique dabka, and metallic sequins with imperial finesse.
              </p>
            </div>
          </div>
          <div className="col-lg-4 col-md-6">
            <div className="alsh-hallmark-card">
              <div className="alsh-hallmark-icon">
                <i className="icon-sizes" />
              </div>
              <h3 className="alsh-hallmark-title">Made-to-Measure Precision</h3>
              <p className="alsh-hallmark-desc">
                Meticulous 32-point anatomical measurement process. From customized shoulder slopes and
                armhole ease to inner silk lining and personalized initials monogramming.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
