"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMounted } from "@/lib/useMounted";
import {
  useCartStore,
  formatINR,
  buildWhatsAppCartCheckoutUrl,
} from "@/lib/cartStore";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQty,
    removeItem,
    getSubtotal,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    getDiscountAmount,
    getFinalTotal,
  } = useCartStore();

  const mounted = useMounted();
  const [couponCode, setCouponCode] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  if (!mounted) return null;

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const finalTotal = getFinalTotal();
  const freeShippingThreshold = 50000;
  const progressPercent = Math.min(
    100,
    Math.round((subtotal / freeShippingThreshold) * 100)
  );
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const whatsappUrl = buildWhatsAppCartCheckoutUrl(items, appliedCoupon);

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply || couponCode).trim();
    if (!code) return;
    const res = applyCoupon(code);
    setCouponFeedback(res);
    if (res.success) {
      setCouponCode("");
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="modal-backdrop fade show"
          onClick={closeCart}
          style={{ zIndex: 1040 }}
        />
      )}

      {/* Cart Drawer Modal */}
      <div
        className={`modal fullRight fade modal-shopping-cart ${
          isOpen ? "show" : ""
        }`}
        id="shoppingCart"
        style={{
          display: isOpen ? "block" : "none",
          zIndex: 1050,
          background: "rgba(0, 0, 0, 0.45)",
        }}
        tabIndex={-1}
        role="dialog"
      >
        <div className="modal-dialog" role="document">
          <div className="modal-content">
            {/* Header */}
            <div className="header">
              <div className="title fw-5">
                Shopping Cart ({items.reduce((s, i) => s + (i.qty || 1), 0)})
              </div>
              <span
                className="icon-close icon-close-popup"
                onClick={closeCart}
                role="button"
                tabIndex={0}
                aria-label="Close"
              />
            </div>

            <div className="wrap">
              {/* Free Shipping Progress */}
              <div className="tf-mini-cart-threshold">
                <div className="tf-progress-bar">
                  <span style={{ width: `${progressPercent}%` }}>
                    <div className="progress-car">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="21"
                        height="14"
                        viewBox="0 0 21 14"
                        fill="currentColor"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M0 0.875C0 0.391751 0.391751 0 0.875 0H13.5625C14.0457 0 14.4375 0.391751 14.4375 0.875V3.0625H17.3125C17.5867 3.0625 17.845 3.19101 18.0104 3.40969L20.8229 7.12844C20.9378 7.2804 21 7.46572 21 7.65625V11.375C21 11.8582 20.6082 12.25 20.125 12.25H17.7881C17.4278 13.2695 16.4554 14 15.3125 14C14.1696 14 13.1972 13.2695 12.8369 12.25H7.72563C7.36527 13.2695 6.39293 14 5.25 14C4.10706 14 3.13473 13.2695 2.77437 12.25H0.875C0.391751 12.25 0 11.8582 0 11.375V0.875ZM2.77437 10.5C3.13473 9.48047 4.10706 8.75 5.25 8.75C6.39293 8.75 7.36527 9.48046 7.72563 10.5H12.6875V1.75H1.75V10.5H2.77437ZM14.4375 8.89937V4.8125H16.8772L19.25 7.94987V10.5H17.7881C17.4278 9.48046 16.4554 8.75 15.3125 8.75C15.0057 8.75 14.7112 8.80264 14.4375 8.89937ZM5.25 10.5C4.76676 10.5 4.375 10.8918 4.375 11.375C4.375 11.8582 4.76676 12.25 5.25 12.25C5.73323 12.25 6.125 11.8582 6.125 11.375C6.125 10.8918 5.73323 10.5 5.25 10.5ZM15.3125 10.5C14.8293 10.5 14.4375 10.8918 14.4375 11.375C14.4375 11.8582 14.8293 12.25 15.3125 12.25C15.7957 12.25 16.1875 11.8582 16.1875 11.375C16.1875 10.8918 15.7957 10.5 15.3125 10.5Z"
                        />
                      </svg>
                    </div>
                  </span>
                </div>
                <div className="tf-progress-msg">
                  {remainingForFreeShipping > 0 ? (
                    <>
                      Add{" "}
                      <span className="price fw-6">
                        {formatINR(remainingForFreeShipping)}
                      </span>{" "}
                      more to enjoy{" "}
                      <span className="fw-6">Complimentary Bespoke Delivery</span>
                    </>
                  ) : (
                    <span className="fw-6 text-success">
                      🎉 Congratulations! You unlocked Complimentary Royal Shipping!
                    </span>
                  )}
                </div>
              </div>

              {/* Items List */}
              <div className="tf-mini-cart-wrap">
                <div className="tf-mini-cart-main">
                  <div className="tf-mini-cart-sroll">
                    <div className="tf-mini-cart-items">
                      {items.length === 0 ? (
                        <div className="text-center py-5">
                          <i
                            className="icon icon-bag"
                            style={{ fontSize: "48px", color: "#ccc" }}
                          />
                          <p className="mt-3 text-muted">
                            Your royal shopping bag is empty.
                          </p>
                          <Link
                            href="/collections/mens-wear"
                            className="tf-btn btn-fill radius-3 animate-hover-btn mt-3"
                            onClick={closeCart}
                          >
                            Explore Collections
                          </Link>
                        </div>
                      ) : (
                        items.map((item) => (
                          <div key={item.id} className="tf-mini-cart-item">
                            <div className="tf-mini-cart-image">
                              <Link href={item.url || "/collections/mens-wear"}>
                                <Image
                                  src={item.image || "/images/logo.png"}
                                  alt={item.title}
                                  width={80}
                                  height={100}
                                  style={{ width: "100%", height: "auto", objectFit: "cover" }}
                                />
                              </Link>
                            </div>
                            <div className="tf-mini-cart-info">
                              <Link
                                className="title link"
                                href={item.url || "/collections/mens-wear"}
                              >
                                {item.title}
                              </Link>
                              <div className="meta-variant">
                                Size: {item.size} {item.color ? `| ${item.color}` : ""}
                              </div>
                              <div className="price fw-6">
                                {formatINR(item.price)}
                              </div>
                              <div className="tf-mini-cart-btns">
                                <div className="wg-quantity small">
                                  <span
                                    className="btn-quantity minus-btn"
                                    onClick={() =>
                                      updateQty(item.id, item.qty - 1)
                                    }
                                    role="button"
                                    tabIndex={0}
                                  >
                                    -
                                  </span>
                                  <input
                                    type="text"
                                    name="number"
                                    value={item.qty}
                                    readOnly
                                  />
                                  <span
                                    className="btn-quantity plus-btn"
                                    onClick={() =>
                                      updateQty(item.id, item.qty + 1)
                                    }
                                    role="button"
                                    tabIndex={0}
                                  >
                                    +
                                  </span>
                                </div>
                                <div
                                  className="tf-mini-cart-remove"
                                  onClick={() => removeItem(item.id)}
                                  role="button"
                                  tabIndex={0}
                                >
                                  Remove
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Total & WhatsApp Checkout Button */}
                {items.length > 0 && (
                  <div className="tf-mini-cart-bottom">
                    <div className="tf-mini-cart-bottom-wrap">
                      {/* Coupon Code Section */}
                      <div className="mb-3 pt-2 pb-2 border-bottom">
                        {appliedCoupon ? (
                          <div
                            className="d-flex justify-content-between align-items-center p-2 rounded"
                            style={{
                              backgroundColor: "#f0fdf4",
                              border: "1px solid #86efac",
                            }}
                          >
                            <div className="d-flex align-items-center gap-2">
                              <span style={{ fontSize: "14px" }}>🏷️</span>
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
                                placeholder="Enter promo code (e.g. ROYAL10)"
                                value={couponCode}
                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                style={{
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.5px",
                                  borderRadius: "4px",
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => handleApplyCoupon()}
                                className="btn btn-sm btn-dark"
                                style={{ fontSize: "12px", padding: "4px 14px", borderRadius: "4px" }}
                              >
                                Apply
                              </button>
                            </div>

                            {/* Quick Coupon Suggestions */}
                            <div className="d-flex gap-2 mt-2 flex-wrap align-items-center">
                              <span className="fs-11 text-muted">Try:</span>
                              <button
                                type="button"
                                onClick={() => handleApplyCoupon("ROYAL10")}
                                className="badge bg-light text-dark border p-1 fs-11 cursor-pointer"
                                style={{ cursor: "pointer" }}
                              >
                                ROYAL10 (10% Off)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApplyCoupon("WEDDING5000")}
                                className="badge bg-light text-dark border p-1 fs-11 cursor-pointer"
                                style={{ cursor: "pointer" }}
                              >
                                WEDDING5000 (₹5k Off)
                              </button>
                            </div>

                            {couponFeedback && (
                              <div
                                className={`mt-2 fs-11 ${
                                  couponFeedback.success ? "text-success fw-6" : "text-danger"
                                }`}
                              >
                                {couponFeedback.message}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="tf-cart-totals-discounts">
                        <div className="tf-cart-total">Subtotal</div>
                        <div className="tf-totals-total-value">
                          {formatINR(subtotal)}
                        </div>
                      </div>

                      {discountAmount > 0 && (
                        <div className="tf-cart-totals-discounts text-success">
                          <div className="tf-cart-total text-success">
                            Coupon Privilege ({appliedCoupon?.code})
                          </div>
                          <div className="tf-totals-total-value fw-6 text-success">
                            - {formatINR(discountAmount)}
                          </div>
                        </div>
                      )}

                      <div className="tf-cart-totals-discounts mt-2 pt-2 border-top">
                        <div className="tf-cart-total fw-6 text-dark" style={{ fontSize: "16px" }}>
                          Total Payable
                        </div>
                        <div className="tf-totals-total-value fw-7" style={{ color: "#B58428", fontSize: "18px" }}>
                          {formatINR(finalTotal)}
                        </div>
                      </div>

                      <div className="tf-cart-tax mt-1">
                        All taxes included. Custom measurements taken via WhatsApp.
                      </div>
                      <div className="tf-mini-cart-line" />

                      {/* Primary Action: Direct WhatsApp Checkout */}
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tf-btn radius-3 w-100 justify-content-center btn-whatsapp-order mb-10"
                        style={{
                          background: "#25D366",
                          color: "#ffffff",
                          fontSize: "15px",
                          fontWeight: 600,
                          padding: "14px 20px",
                          borderRadius: "6px",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          textDecoration: "none",
                          border: "none",
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 32 32"
                          fill="currentColor"
                        >
                          <path d="M16 2.667C8.636 2.667 2.667 8.636 2.667 16c0 2.457.669 4.846 1.942 6.942L2.667 29.333l6.574-1.905A13.272 13.272 0 0016 29.333c7.364 0 13.333-5.969 13.333-13.333S23.364 2.667 16 2.667zm6.757 18.73c-.28.788-1.636 1.487-2.27 1.579-.607.087-1.398.125-2.261-.153a17.26 17.26 0 01-5.112-2.738 18.397 18.397 0 01-3.66-4.218c-.803-1.07-1.282-2.316-1.282-3.633 0-1.579.803-2.355 1.092-2.653.28-.288.616-.36.822-.36.205 0 .411.002.589.011.196.01.458-.073.719.552.28.673.953 2.327 1.037 2.497.084.17.14.37.028.59-.112.22-.168.358-.336.554-.168.196-.353.438-.505.589-.168.168-.344.35-.148.687.196.336.872 1.436 1.87 2.326 1.286 1.146 2.37 1.503 2.706 1.67.336.168.533.14.73-.084.196-.224.84-1.026 1.064-1.38.224-.354.448-.295.753-.18.307.112 1.942.916 2.278 1.084.336.168.56.252.644.392.084.14.084.812-.196 1.6z" />
                        </svg>
                        Checkout via WhatsApp
                      </a>

                      <div className="tf-mini-cart-view-checkout d-flex gap-10">
                        <Link
                          href="/view-cart"
                          className="tf-btn btn-outline radius-3 link w-100 justify-content-center"
                          onClick={closeCart}
                        >
                          View Cart
                        </Link>
                        <Link
                          href="/checkout"
                          className="tf-btn btn-fill animate-hover-btn radius-3 w-100 justify-content-center"
                          onClick={closeCart}
                        >
                          <span>Standard Checkout</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
