"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CartItem, formatINR, useCartStore } from "@/lib/cartStore";
import { CheckoutFormData } from "./BillingForm";

interface OrderSummaryProps {
  items: CartItem[];
  subtotal: number;
  formData: CheckoutFormData;
  setFormData: React.Dispatch<React.SetStateAction<CheckoutFormData>>;
  isSubmitting?: boolean;
}

export default function OrderSummary({
  items,
  subtotal,
  formData,
  setFormData,
  isSubmitting = false,
}: OrderSummaryProps) {
  const { appliedCoupon, applyCoupon, removeCoupon, getDiscountAmount, getFinalTotal } =
    useCartStore();

  const [checkoutCouponCode, setCheckoutCouponCode] = useState("");
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const discountAmount = getDiscountAmount();
  const finalTotal = getFinalTotal();

  const handleApply = (codeToUse?: string) => {
    const code = (codeToUse || checkoutCouponCode).trim();
    if (!code) return;
    const res = applyCoupon(code);
    setFeedback(res);
    if (res.success) {
      setCheckoutCouponCode("");
    }
  };

  return (
    <div className="tf-page-cart-footer">
      <div className="tf-cart-footer-inner">
        <h5 className="fw-5 mb_20">Your Order Summary</h5>
        <div className="tf-page-cart-checkout widget-wrap-checkout">
          <ul className="wrap-checkout-product">
            {items.map((item) => (
              <li key={`${item.id}-${item.size}`} className="checkout-product-item">
                <figure
                  className="img-product"
                  style={{
                    width: "64px",
                    height: "80px",
                    overflow: "hidden",
                    borderRadius: "6px",
                    position: "relative",
                  }}
                >
                  <Image
                    src={item.image || "/images/logo.png"}
                    alt={item.title}
                    fill
                    sizes="64px"
                    style={{ objectFit: "cover" }}
                  />
                  <span className="quantity">{item.qty}</span>
                </figure>
                <div className="content">
                  <div className="info">
                    <p className="name" style={{ fontSize: "14px", fontWeight: 500 }}>
                      {item.title}
                    </p>
                    <span className="variant fs-12 text-muted">Size: {item.size}</span>
                  </div>
                  <span className="price fw-6">{formatINR(item.price * item.qty)}</span>
                </div>
              </li>
            ))}
          </ul>

          {/* Promo Coupon Box in Checkout */}
          <div className="mb-3 pt-3 border-top">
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
                    placeholder="Promo code (e.g. ROYAL10)"
                    value={checkoutCouponCode}
                    onChange={(e) => setCheckoutCouponCode(e.target.value.toUpperCase())}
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
                {feedback && (
                  <div className={`mt-2 fs-11 ${feedback.success ? "text-success fw-6" : "text-danger"}`}>
                    {feedback.message}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="d-flex justify-content-between line pb_10 pt-2 border-top">
            <span className="fs-14 text-muted">Subtotal</span>
            <span className="fw-6 fs-14 text-dark">{formatINR(subtotal)}</span>
          </div>

          {discountAmount > 0 && (
            <div className="d-flex justify-content-between line pb_10 text-success">
              <span className="fs-14 text-success">Coupon Discount ({appliedCoupon?.code})</span>
              <span className="fw-6 fs-14 text-success">- {formatINR(discountAmount)}</span>
            </div>
          )}

          <div className="d-flex justify-content-between line pb_20 mt-2 pt-2 border-top">
            <h6 className="fw-6 text-dark">Total Amount</h6>
            <h6 className="total fw-7" style={{ color: "#B58428", fontSize: "20px" }}>
              {formatINR(finalTotal)}
            </h6>
          </div>

          <div className="wd-check-payment my-3">
            <div className="fieldset-radio mb_15">
              <input
                type="radio"
                name="payment"
                id="wa-checkout"
                className="tf-check"
                checked={formData.paymentMethod === "whatsapp"}
                onChange={() => setFormData({ ...formData, paymentMethod: "whatsapp" })}
              />
              <label htmlFor="wa-checkout" className="fw-5">
                👑 WhatsApp Concierge Order (Recommended)
              </label>
            </div>
            <div className="fieldset-radio mb_15">
              <input
                type="radio"
                name="payment"
                id="bank-wire"
                className="tf-check"
                checked={formData.paymentMethod === "bank"}
                onChange={() => setFormData({ ...formData, paymentMethod: "bank" })}
              />
              <label htmlFor="bank-wire">Direct Atelier Bank Wire Transfer</label>
            </div>
            <div className="fieldset-radio mb_20">
              <input
                type="radio"
                name="payment"
                id="cod-fitting"
                className="tf-check"
                checked={formData.paymentMethod === "cod"}
                onChange={() => setFormData({ ...formData, paymentMethod: "cod" })}
              />
              <label htmlFor="cod-fitting">Showroom Fitting &amp; Consultation</label>
            </div>

            <div className="box-checkbox fieldset-radio mb_20">
              <input
                type="checkbox"
                id="check-agree-checkout"
                className="tf-check"
                checked={formData.agree}
                onChange={(e) => setFormData({ ...formData, agree: e.target.checked })}
              />
              <label htmlFor="check-agree-checkout" className="text_black-2 fs-13">
                I agree to the website{" "}
                <Link href="/terms-conditions" className="text-decoration-underline">
                  terms and conditions
                </Link>{" "}
                and understand bespoke creations are hand-tailored.
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="tf-btn w-100 radius-3 btn-fill animate-hover-btn justify-content-center"
            style={{
              backgroundColor: isSubmitting ? "#1b9c4c" : "#25D366",
              borderColor: isSubmitting ? "#1b9c4c" : "#25D366",
              color: "#fff",
              padding: "14px",
              fontWeight: 600,
              cursor: isSubmitting ? "not-allowed" : "pointer",
              opacity: isSubmitting ? 0.8 : 1,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            {isSubmitting ? (
              <>
                <span
                  style={{
                    display: "inline-block",
                    width: "16px",
                    height: "16px",
                    border: "2px solid #ffffff",
                    borderTopColor: "transparent",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                  }}
                />
                <span>Securing your royal order...</span>
              </>
            ) : (
              <span>Place Order &bull; Connect to WhatsApp Concierge</span>
            )}
          </button>

          <div className="text-center mt-3">
            <Link
              href="/invoice"
              target="_blank"
              className="fs-13 text-muted text-decoration-underline"
            >
              View Sample Tax Invoice format
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
