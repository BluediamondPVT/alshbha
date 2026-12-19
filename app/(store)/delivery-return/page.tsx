import React from "react";
import type { Metadata } from "next";
import { WHATSAPP_PHONE, WHATSAPP_DISPLAY } from "@/lib/cartStore";

export const metadata: Metadata = {
  title: "Delivery & Returns | Alsh Designer Menswear",
  description:
    "Information about our insured worldwide white-glove delivery, bespoke fittings, and complimentary atelier alterations.",
};

export default function DeliveryReturnPage() {
  return (
    <div className="alsh-policy-page">
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">Delivery &amp; Returns</div>
        </div>
      </div>

      {/* main-page */}
      <section className="flat-spacing-25">
        <div className="container">
          <div className="tf-main-area-page tf-page-delivery">
            <div className="box">
              <h4>Delivery &amp; White-Glove Dispatch</h4>
              <ul className="tag-list">
                <li>All bespoke groom couture pieces are shipped via insured DHL Express or FedEx Priority.</li>
                <li>Complimentary insured shipping for all bespoke bridal &amp; groom orders across India.</li>
                <li>International orders dispatched with live airway tracking and signature confirmation upon delivery.</li>
                <li>Delivered in custom waterproof royal garment chests to preserve embroidery integrity.</li>
              </ul>
            </div>

            <div className="box">
              <h4>Bespoke Fittings &amp; Alterations Policy</h4>
              <ul className="tag-list">
                <li>Every made-to-measure outfit features 2 to 3 inches of built-in internal silk seam margin.</li>
                <li>We offer complimentary master adjustments within 14 days of delivery at our flagship boutiques.</li>
                <li>Due to the customized nature of bespoke hand-embroidered groom wear, items cannot be returned for cash refund, but our atelier guarantees a flawless tailored fit.</li>
                <li>For any measurement questions, our master cutters will schedule a complimentary video fitting session.</li>
              </ul>
            </div>

            <div className="box">
              <h4>Concierge Atelier Assistance</h4>
              <p>Connect directly with our client care team for shipping updates or fitting assistance:</p>
              <p className="text_black-2">Email: concierge@alshdesigner.com</p>
              <p className="text_black-2">
                Direct Phone &amp; WhatsApp:{" "}
                <a href={`https://wa.me/${WHATSAPP_PHONE}`} target="_blank" rel="noopener noreferrer">
                  {WHATSAPP_DISPLAY}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
