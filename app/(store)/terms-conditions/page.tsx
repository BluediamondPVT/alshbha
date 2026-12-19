import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | Alsh Designer Menswear",
  description:
    "Review our bespoke terms, made-to-measure guarantees, and salon ordering policies at Alsh Designer.",
};

export default function TermsConditionsPage() {
  return (
    <div className="alsh-terms-page">
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">Terms &amp; Conditions</div>
        </div>
      </div>

      {/* main-page */}
      <section className="flat-spacing-25">
        <div className="container">
          <div className="tf-main-area-page tf-terms-conditions">
            <div className="box">
              <h4>Bespoke Orders &amp; Handcrafted Karigari</h4>
              <p>
                Every Alsh Designer couture garment is individually handcrafted using pure Banarasi silks, Italian suiting
                fabrics, bullion gold/silver wire, and hand-stitched zardozi embroidery. Because of the artisanal nature
                of hand embroidery, slight natural variations in bullion sheen and texture are hallmarks of authentic
                craftsmanship rather than imperfections.
              </p>
            </div>

            <div className="box">
              <h4>Made-to-Measure Specifications &amp; Sizing</h4>
              <p>
                Clients are responsible for providing precise measurements using our anatomical guide or during virtual
                video consultations. All garments are crafted with 2 to 3 inches of interior margins to accommodate
                future minor adjustments. Our ateliers provide complimentary post-delivery alterations within 14 days of
                receipt.
              </p>
            </div>

            <div className="box">
              <h4>Intellectual Property &amp; Royal Monograms</h4>
              <p>
                All silhouettes, embroidery blueprints, photography, and brand identifiers displayed on this website are
                the exclusive intellectual property of Alsh Designer Couture. Unauthorized reproduction or commercial
                imitation is strictly prohibited under international copyright laws.
              </p>
            </div>

            <div className="box">
              <h4>Shipping &amp; Worldwide Delivery</h4>
              <p>
                All shipments are carried out via insured global logistics partners (DHL Express, FedEx Priority). Title
                and risk of loss transfer upon signature receipt by the client or authorized recipient at the specified
                destination address.
              </p>
            </div>

            <div className="box">
              <h4>Governing Law &amp; Jurisdiction</h4>
              <p>
                These terms and conditions are governed by and construed in accordance with the laws of India, with
                exclusive jurisdiction vested in the courts of Mumbai, Maharashtra.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
