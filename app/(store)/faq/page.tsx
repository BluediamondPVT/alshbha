"use client";

import React, { useState } from "react";
import Link from "next/link";
import { WHATSAPP_PHONE } from "@/lib/cartStore";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSection {
  category: string;
  items: FAQItem[];
}

export default function FAQPage() {
  const [openIndex, setOpenIndex] = useState<string>("0-0");

  const faqData: FAQSection[] = [
    {
      category: "Bespoke Sizing & Tailoring",
      items: [
        {
          question: "How does bespoke sizing work for online orders?",
          answer:
            "Once you place an order through our store, our Master Stylist connects with you directly on WhatsApp to guide you through our 5-minute measurement checklist or schedule a live video fitting session.",
        },
        {
          question: "Can I customize embroidery, color, or lapel details?",
          answer:
            "Yes. Every Alsh Designer sherwani, bandhgala, and tuxedo is handcrafted to order. You can request custom zardozi motifs, lining colors, or button finishes with your stylist before stitching begins.",
        },
        {
          question: "What if I need minor fit adjustments after delivery?",
          answer:
            "All bespoke garments are tailored with generous inner seam allowances. Complimentary alterations are available at our flagship atelier, and for outstation/international patrons we reimburse local tailoring adjustments as per our fit guarantee.",
        },
        {
          question: "Do you offer ready-to-ship sizes for urgent events?",
          answer:
            "Yes, select signature silhouettes in standard sizes (38 to 44) are available for express dispatch within 48–72 hours. Message our concierge on WhatsApp for immediate availability.",
        },
      ],
    },
    {
      category: "Orders, WhatsApp Concierge & Payments",
      items: [
        {
          question: "How does the WhatsApp Checkout & Concierge flow work?",
          answer:
            "When you submit an order on our website, a unique Order Number (e.g. ALSH-2026-XXXX) is saved in our registry and your inquiry opens directly with our Master Stylist on WhatsApp to confirm measurements, fabric availability, and payment.",
        },
        {
          question: "How can I track my bespoke tailoring progress?",
          answer:
            "You can track your order anytime on our Track Order page using your Order Number or registered 10-digit WhatsApp mobile number, or from your Account dashboard.",
        },
        {
          question: "What payment methods are accepted?",
          answer:
            "We accept UPI, NetBanking, all major Credit/Debit Cards, and bank transfers via secure payment links shared by our official concierge after order confirmation. Custom orders typically require a 50% booking advance.",
        },
        {
          question: "Can I apply promo codes to bespoke orders?",
          answer:
            "Yes. Valid atelier privilege codes can be applied directly inside the Cart Drawer or on the Checkout page before confirming your order.",
        },
      ],
    },
    {
      category: "Delivery, Care & Returns",
      items: [
        {
          question: "How long does crafting and delivery take?",
          answer:
            "Handcrafted bespoke ensembles typically require 7–10 business days for tailoring and quality inspection, followed by insured express courier delivery across India and worldwide.",
        },
        {
          question: "Do you ship internationally?",
          answer:
            "Yes, we ship worldwide via DHL/FedEx Express with full tracking. International delivery generally takes 4–7 business days after dispatch.",
        },
        {
          question: "How should I care for embroidered sherwanis and tuxedos?",
          answer:
            "We recommend specialist dry-cleaning only. Store your garment in the breathable muslin garment bag provided with your order, away from direct sunlight and moisture.",
        },
        {
          question: "What is your return and exchange policy?",
          answer:
            "Ready-to-ship standard-size pieces are eligible for size exchange within 7 days of delivery if unworn with tags intact. Custom-stitched bespoke garments are covered under our complimentary alteration & fit assurance.",
        },
      ],
    },
  ];

  const toggleAccordion = (id: string) => {
    setOpenIndex((prev) => (prev === id ? "" : id));
  };

  return (
    <>
      {/* page-title */}
      <div className="tf-page-title style-2">
        <div className="container-full">
          <div className="heading text-center">Frequently Asked Questions</div>
        </div>
      </div>
      {/* /page-title */}

      {/* FAQ */}
      <section className="flat-spacing-11">
        <div className="container">
          <div className="tf-accordion-wrap d-flex justify-content-between">
            <div className="content">
              {faqData.map((section, sIdx) => (
                <React.Fragment key={sIdx}>
                  <h5 className="mb_24">{section.category}</h5>
                  <div
                    className={`flat-accordion style-default has-btns-arrow ${
                      sIdx < faqData.length - 1 ? "mb_60" : ""
                    }`}
                  >
                    {section.items.map((item, iIdx) => {
                      const id = `${sIdx}-${iIdx}`;
                      const isOpen = openIndex === id;
                      return (
                        <div key={iIdx} className={`flat-toggle ${isOpen ? "active" : ""}`}>
                          <div
                            className={`toggle-title ${isOpen ? "active" : ""}`}
                            onClick={() => toggleAccordion(id)}
                            style={{ cursor: "pointer" }}
                          >
                            {item.question}
                          </div>
                          {isOpen && (
                            <div className="toggle-content" style={{ display: "block" }}>
                              <p>{item.answer}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </React.Fragment>
              ))}
            </div>

            <div className="box tf-other-content radius-10 bg_grey-8">
              <h5 className="mb_20">Have a question?</h5>
              <p className="text_black-2 mb_40">
                Need personalized styling advice, urgent wedding delivery dates, or custom measurement assistance?
                Connect directly with our Master Stylist &amp; Atelier Concierge.
              </p>
              <div className="d-flex gap-20 align-items-center">
                <Link
                  href="/contact"
                  className="tf-btn radius-3 btn-fill animate-hover-btn justify-content-center"
                >
                  Contact us
                </Link>
                <a
                  href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                    "Hello Alsh Designer! I have a question regarding bespoke sizing and orders."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tf-btn btn-line"
                >
                  WhatsApp Concierge<i className="icon icon-arrow1-top-left" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* /FAQ */}
    </>
  );
}
