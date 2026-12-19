"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CartItem,
  formatINR,
  buildWhatsAppCartCheckoutUrl,
  useCartStore,
} from "@/lib/cartStore";

interface CartSummaryProps {
  subtotal: number;
  items: CartItem[];
}

export default function CartSummary({ subtotal, items }: CartSummaryProps) {
  const [agreed, setAgreed] = useState(true);
  const [couponInput, setCouponInput] = useState("");
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const { appliedCoupon, applyCoupon, removeCoupon, getDiscountAmount, getFinalTotal } =
    useCartStore();

  const discountAmount = getDiscountAmount();
  const finalTotal = getFinalTotal();

  const handleApply = (codeToUse?: string) => {
    const code = (codeToUse || couponInput).trim();
    if (!code) return;
    const res = applyCoupon(code);
    setFeedback(res);
    if (res.success) {
      setCouponInput("");
    }
  };

  const freeShippingThreshold = 25000;
  const progressPercent = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const whatsappUrl = buildWhatsAppCartCheckoutUrl(items, appliedCoupon);

  return (
    <div className="tf-page-cart-footer">
      <div className="tf-cart-footer-inner">
        {/* Free Shipping Progress */}
        <div className="tf-free-shipping-bar">
          <div className="tf-progress-bar">
            <span style={{ width: `${progressPercent}%`, backgroundColor: "#B58428" }} />
          </div>
          <div className="tf-progress-msg">
            {remainingForFreeShipping > 0 ? (
              <>
                Add <span className="price fw-6">{formatINR(remainingForFreeShipping)}</span> more to enjoy{" "}
                <span className="fw-6">Free Insured Express Delivery</span>
              </>
            ) : (
              <span className="fw-6" style={{ color: "#B58428" }}>
                ✦ You have unlocked Free Insured Express Delivery!
              </span>
            )}
          </div>
        </div>

        {/* Checkout Card */}
        <div className="tf-page-cart-checkout">
          {/* Promo Coupon Box */}
          <div className="mb-3 pb-3 border-bottom">
            {appliedCoupon ? (
              <div
                className="d-flex justify-content-between align-items-center p-2 rounded"
                style={{ backgroundColor: "#f0fdf4", border: "1px solid #86efac" }}
              >
                <div className="d-flex align-items-center gap-2">
                  <span>🏷️</span>
                  <div>
                    <strong className="fs-13 text-dark">{appliedCoupon.code}</strong>
                    <div className="fs-11 text-muted">{appliedCoupon.description}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="btn btn-link text-danger p-0 fs-12 text-decoration-none"
                  style={{ fontWeight: 600 }}
                >
                  Remove
                </button>
              </div>
            ) : (
              <div>
                <div className="d-flex gap-2">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Enter coupon (e.g. ROYAL10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    style={{ fontSize: "12px", textTransform: "uppercase" }}
                  />
                  <button
                    type="button"
                    onClick={() => handleApply()}
                    className="btn btn-sm btn-dark"
                    style={{ fontSize: "12px", padding: "4px 14px" }}
                  >
                    Apply
                  </button>
                </div>
                {/* Suggestions */}
                <div className="d-flex gap-2 mt-2 flex-wrap align-items-center">
                  <span className="fs-11 text-muted">Try:</span>
                  <button
                    type="button"
                    onClick={() => handleApply("ROYAL10")}
                    className="badge bg-light text-dark border p-1 fs-11 cursor-pointer"
                    style={{ cursor: "pointer" }}
                  >
                    ROYAL10 (10% Off)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApply("WEDDING5000")}
                    className="badge bg-light text-dark border p-1 fs-11 cursor-pointer"
                    style={{ cursor: "pointer" }}
                  >
                    WEDDING5000 (₹5k Off)
                  </button>
                </div>
                {feedback && (
                  <div className={`mt-2 fs-11 ${feedback.success ? "text-success fw-6" : "text-danger"}`}>
                    {feedback.message}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="tf-cart-totals-discounts mb-2">
            <span className="fs-14 text-muted">Subtotal</span>
            <span className="total-value fs-14 text-dark">{formatINR(subtotal)}</span>
          </div>

          {discountAmount > 0 && (
            <div className="tf-cart-totals-discounts text-success mb-2">
              <span className="fs-14 text-success">Coupon Privilege ({appliedCoupon?.code})</span>
              <span className="total-value fs-14 fw-6 text-success">- {formatINR(discountAmount)}</span>
            </div>
          )}

          <div className="tf-cart-totals-discounts mt-2 pt-2 border-top">
            <h3 className="fw-6 text-dark" style={{ fontSize: "16px" }}>
              Total Amount
            </h3>
            <span className="total-value fw-7" style={{ color: "#B58428", fontSize: "18px" }}>
              {formatINR(finalTotal)}
            </span>
          </div>
          <p className="tf-cart-tax">
            Taxes &amp; bespoke tailoring included. Shipping calculated at checkout.
          </p>
          <div className="cart-checkbox mb-3">
            <input
              type="checkbox"
              className="tf-check"
              id="check-agree"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <label htmlFor="check-agree" className="fw-4">
              I agree with the <Link href="/terms-conditions">terms and conditions</Link>
            </label>
          </div>

          <div className="cart-checkout-btn d-flex flex-column gap-2">
            <a
              href={buildWhatsAppCartCheckoutUrl(items)}
              target="_blank"
              rel="noopener noreferrer"
              className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
              style={{
                backgroundColor: "#25D366",
                borderColor: "#25D366",
                color: "#fff",
                fontWeight: 600,
              }}
            >
              <span>Checkout via WhatsApp &bull; Concierge</span>
            </a>
            <Link
              href="/checkout"
              className="tf-btn w-100 btn-fill animate-hover-btn radius-3 justify-content-center"
              style={{ backgroundColor: "#171513", borderColor: "#171513" }}
            >
              <span>Proceed to Standard Checkout</span>
            </Link>
          </div>

          <div className="tf-page-cart_imgtrust mt-4">
            <p className="text-center fw-6 mb-2">Guaranteed Royal Atelier Service</p>
            <p className="text-center text-muted fs-12">
              100% Authentic Handcrafted Karigari &bull; Bespoke Alterations &bull; Insured Worldwide Dispatch
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
