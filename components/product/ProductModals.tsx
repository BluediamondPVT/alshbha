"use client";

import React, { useState } from "react";
import { Product } from "@/lib/catalog";
import { WHATSAPP_PHONE } from "@/lib/cartStore";

interface ProductModalsProps {
  activeModal: string | null;
  onCloseModal: () => void;
  product: Product;
}

const MODAL_TITLES: Record<string, string> = {
  find_size: "Atelier Sizing & Measurement Guide",
  ask_question: "Atelier Concierge & Bespoke Inquiry",
  delivery_return: "Bespoke Delivery & Alterations",
  share_social: "Share Royal Creation",
  compare_color: "Fabric Drapes & Royal Palette",
  pickup_available: "Flagship Boutiques & Showrooms",
};

export default function ProductModals({
  activeModal,
  onCloseModal,
  product,
}: ProductModalsProps) {
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");

  if (!activeModal) return null;

  const modalTitle = MODAL_TITLES[activeModal] || activeModal.replace("_", " ");

  const handleAskQuestionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryPhone.trim()) {
      alert("Please provide your name and WhatsApp number.");
      return;
    }

    const lines: string[] = [
      "👑 *BESPOKE INQUIRY — ALSH DESIGNER ATELIER* 👑",
      "",
      `*Product:* ${product.title}`,
      `*Category:* ${product.categoryName || "Bespoke Couture"}`,
      `*Customer:* ${inquiryName.trim()}`,
      `*Phone:* ${inquiryPhone.trim()}`,
      "",
      `*Inquiry / Customization Query:*`,
      `${inquiryMessage.trim() || "Interested in custom styling, measurements, and wedding dates."}`,
      "",
      `Please connect with me on WhatsApp for tailoring consultation.`
    ];

    const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(waUrl, "_blank");

    setInquiryName("");
    setInquiryPhone("");
    setInquiryMessage("");
    onCloseModal();
  };

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", zIndex: 1050 }}
      onClick={onCloseModal}
    >
      <div
        className="modal-dialog modal-dialog-centered"
        style={{ maxWidth: "550px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-content p-4" style={{ borderRadius: "8px" }}>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="modal-title fw-6" style={{ fontSize: "17px", color: "#171513" }}>
              {modalTitle}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onCloseModal}
              aria-label="Close"
            />
          </div>

          {activeModal === "find_size" && (
            <div>
              <p className="text-muted mb-3">
                Use our 32-point anatomical chest guide to select your perfect bespoke fit:
              </p>
              <table className="table table-bordered text-center">
                <thead className="table-light">
                  <tr>
                    <th>Size</th>
                    <th>Chest (Inches)</th>
                    <th>Waist (Inches)</th>
                    <th>Shoulder (Inches)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>38</td>
                    <td>38&quot;</td>
                    <td>32&quot;</td>
                    <td>17.5&quot;</td>
                  </tr>
                  <tr>
                    <td>40</td>
                    <td>40&quot;</td>
                    <td>34&quot;</td>
                    <td>18.0&quot;</td>
                  </tr>
                  <tr>
                    <td>42</td>
                    <td>42&quot;</td>
                    <td>36&quot;</td>
                    <td>18.5&quot;</td>
                  </tr>
                  <tr>
                    <td>44</td>
                    <td>44&quot;</td>
                    <td>38&quot;</td>
                    <td>19.0&quot;</td>
                  </tr>
                </tbody>
              </table>
              <p className="text-muted fs-13 mb-0">
                Need custom tailoring? Our masterji will schedule a video fitting consultation upon order confirmation.
              </p>
            </div>
          )}

          {activeModal === "ask_question" && (
            <form onSubmit={handleAskQuestionSubmit}>
              <div className="p-2 mb-3 rounded" style={{ backgroundColor: "#faf8f5", border: "1px solid #ebd9a2" }}>
                <span className="fs-12 text-muted">Inquiring about:</span>
                <div className="fw-6 fs-14 text-dark">{product.title}</div>
              </div>

              <div className="mb-3">
                <label className="form-label fs-14 fw-5">Your Name *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="e.g. Rahil Merchant"
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label fs-14 fw-5">WhatsApp Contact Number *</label>
                <input
                  type="tel"
                  className="form-control"
                  required
                  placeholder="+91 98765 43210"
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label fs-14 fw-5">Inquiry / Customization Notes</label>
                <textarea
                  className="form-control"
                  rows={3}
                  placeholder="Ask about wedding dates, matching bride colors, custom embroidery..."
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="tf-btn btn-fill w-100 justify-content-center d-flex align-items-center gap-2"
                style={{ backgroundColor: "#171513", borderColor: "#171513", padding: "12px 20px" }}
              >
                <i className="icon icon-chat fs-16" style={{ color: "#25D366" }} />
                <span>Send Inquiry via WhatsApp</span>
              </button>
              <div className="text-center mt-2 fs-11 text-muted">
                Direct connection with Master Tailor &bull; Instant Response
              </div>
            </form>
          )}

          {activeModal === "delivery_return" && (
            <div>
              <h6 className="fw-6">Bespoke Delivery</h6>
              <p className="text-muted fs-14 mb-3">
                Every ensemble is handcrafted. Domestic express dispatch takes 7-10 business days. International shipping via DHL Express delivers in 12-26 days.
              </p>
              <h6 className="fw-6">Returns &amp; Alterations</h6>
              <p className="text-muted fs-14 mb-0">
                Complimentary fitting adjustments at our ateliers in Mumbai and Delhi. 30 days worldwide return guarantee on non-customized standard sizes.
              </p>
            </div>
          )}

          {activeModal === "share_social" && (
            <div className="text-center py-2">
              <p className="text-muted mb-3">Share this heirloom ensemble with your wedding party:</p>
              <div className="d-flex justify-content-center gap-3">
                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    `Look at this royal bespoke ensemble: ${product.title}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-success d-flex align-items-center gap-2"
                >
                  <i className="icon-chat" /> WhatsApp
                </a>
                <button
                  type="button"
                  className="btn btn-outline-dark"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    alert("Link copied to clipboard!");
                    onCloseModal();
                  }}
                >
                  Copy Link
                </button>
              </div>
            </div>
          )}

          {activeModal === "compare_color" && (
            <div>
              <p className="text-muted mb-3">Available royal fabric drapes for this design:</p>
              <div className="d-flex gap-3 align-items-center">
                <div className="text-center">
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      background: "#0b1a30",
                      margin: "0 auto 8px",
                    }}
                  />
                  <span className="fs-13 fw-6">Royal Navy</span>
                </div>
                <div className="text-center">
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      background: "#111111",
                      margin: "0 auto 8px",
                    }}
                  />
                  <span className="fs-13 fw-6">Imperial Black</span>
                </div>
                <div className="text-center">
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      background: "#3d1e1e",
                      margin: "0 auto 8px",
                    }}
                  />
                  <span className="fs-13 fw-6">Burgundy Wine</span>
                </div>
              </div>
            </div>
          )}

          {activeModal === "pickup_available" && (
            <div>
              <h6 className="fw-6 mb-2">Alsh Designer Atelier Locations</h6>
              <ul className="list-unstyled text-muted fs-14 mb-0">
                <li className="mb-2">📍 <strong>Mumbai:</strong> Linking Road, Bandra West. Mon-Sun (11am - 9pm)</li>
                <li className="mb-2">📍 <strong>Delhi:</strong> Mehrauli Heritage Couture Lane. Mon-Sun (11am - 8:30pm)</li>
                <li>📍 <strong>Dubai:</strong> Jumeirah Bespoke Suite (By Appointment)</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
