"use client";

import React, { useState, useEffect } from "react";
import { Product } from "@/lib/catalog";
import { formatINR } from "@/lib/cartStore";

interface ProductInfoProps {
  product: Product;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onAddToCart: (e: React.MouseEvent) => void;
  whatsappUrl: string;
  onOpenModal: (modal: string) => void;
}

export default function ProductInfo({
  product,
  selectedSize,
  onSelectSize,
  quantity,
  onQuantityChange,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  whatsappUrl,
  onOpenModal,
}: ProductInfoProps) {
  // Countdown timer state
  const [countdown, setCountdown] = useState({
    days: 11,
    hours: 15,
    mins: 51,
    secs: 27,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.secs > 0) {
          return { ...prev, secs: prev.secs - 1 };
        } else if (prev.mins > 0) {
          return { ...prev, mins: prev.mins - 1, secs: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, mins: 59, secs: 59 };
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 28;

  const currentSize = selectedSize || product.sizes[0] || "38";

  return (
    <div className="tf-product-info-list other-image-zoom">
      {/* Title */}
      <div className="tf-product-info-title">
        <h5>{product.title}</h5>
      </div>

      {/* Badges & Status */}
      <div className="tf-product-info-badges">
        <div className="badges">{product.badge || "Bespoke Collection"}</div>
        <div className="product-status-content">
          <i className="icon-lightning" />
          <p className="fw-6">High Demand! Handcrafted by master artisans.</p>
        </div>
      </div>

      {/* Price with sale badge */}
      <div className="tf-product-info-price">
        <div className="price-on-sale">{formatINR(product.price)}</div>
        {product.originalPrice && (
          <div className="compare-at-price">{formatINR(product.originalPrice)}</div>
        )}
        {discountPercent > 0 && (
          <div className="badges-on-sale">
            <span>{discountPercent}</span>% OFF
          </div>
        )}
      </div>

      {/* Liveview Count */}
      <div className="tf-product-info-liveview">
        <div className="liveview-count">38</div>
        <p className="fw-6">People are viewing this designer piece right now</p>
      </div>

      {/* Countdown Box */}
      <div className="tf-product-info-countdown">
        <div className="countdown-wrap">
          <div className="countdown-title">
            <i className="icon-time tf-ani-tada" />
            <p>LIMITED EDITION BESPOKE ORDER</p>
          </div>
          <div className="tf-countdown style-1">
            <div
              className="js-countdown"
              style={{
                color: "#e23b3b",
                fontWeight: 700,
                fontSize: "16px",
                marginTop: "4px",
              }}
            >
              {countdown.days}Days : {countdown.hours}Hours : {countdown.mins}Mins : {countdown.secs}Secs
            </div>
          </div>
        </div>
      </div>

      {/* Size Variant Picker */}
      <div className="tf-product-info-variant-picker">
        <div className="variant-picker-item">
          <div className="d-flex justify-content-between align-items-center">
            <div className="variant-picker-label">
              Size (Chest): <span className="fw-6 variant-picker-label-value">{currentSize}</span>
            </div>
            <a
              href="#find_size"
              className="find-size fw-6"
              onClick={(e) => {
                e.preventDefault();
                onOpenModal("find_size");
              }}
            >
              Find your size
            </a>
          </div>
          <div className="variant-picker-values">
            {product.sizes.map((sz) => (
              <React.Fragment key={sz}>
                <input
                  type="radio"
                  name="size1"
                  id={`values-${sz}`}
                  checked={currentSize === sz}
                  onChange={() => onSelectSize(sz)}
                />
                <label
                  className="style-text size-btn"
                  htmlFor={`values-${sz}`}
                  data-value={sz}
                >
                  <p>{sz}</p>
                </label>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Quantity & Add to Cart + WhatsApp */}
      <div className="tf-product-info-quantity">
        <div className="quantity-title fw-6">Quantity</div>
        <div className="wg-quantity">
          <span
            className="btn-quantity minus-btn"
            onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
          >
            -
          </span>
          <input
            type="text"
            name="number"
            value={quantity}
            readOnly
          />
          <span
            className="btn-quantity plus-btn"
            onClick={() => onQuantityChange(quantity + 1)}
          >
            +
          </span>
        </div>
      </div>

      {/* Action Buttons: Add to Cart, Wishlist, Compare */}
      <div className="tf-product-info-buy-button">
        <form onSubmit={(e) => e.preventDefault()}>
          <div className="d-flex gap-10 mb-3">
            <a
              href="#"
              onClick={onAddToCart}
              className="tf-btn btn-fill justify-content-center fw-6 fs-16 flex-grow-1 animate-hover-btn btn-add-to-cart"
            >
              <span>Add to cart - {formatINR(product.price * quantity)}</span>
            </a>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onToggleWishlist();
              }}
              className={`tf-product-btn-wishlist hover-tooltip box-icon bg_white wishlist btn-icon-action ${
                isWishlisted ? "active" : ""
              }`}
              aria-label="Wishlist"
            >
              <span className={`icon icon-heart ${isWishlisted ? "text-danger" : ""}`} />
              <span className="tooltip">
                {isWishlisted ? "Remove Wishlist" : "Add to Wishlist"}
              </span>
            </a>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                alert("Compare feature: Added to comparative atelier list!");
              }}
              className="tf-product-btn-wishlist hover-tooltip box-icon bg_white compare btn-icon-action"
              aria-label="Compare"
            >
              <span className="icon icon-compare" />
              <span className="tooltip">Compare</span>
            </a>
          </div>

          {/* Primary Action: Direct WhatsApp Order Button */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tf-btn w-100 justify-content-center fw-6 fs-16 text-white btn-whatsapp-order d-flex align-items-center gap-10"
            style={{
              backgroundColor: "#25D366",
              borderColor: "#25D366",
              borderRadius: "4px",
              padding: "14px 24px",
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.016-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.707 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
            </svg>
            <span>Order via WhatsApp</span>
          </a>
        </form>
      </div>

      {/* Pickup Availability */}
      <div className="tf-product-info-pickup mt-3">
        <div className="pickup-wrap d-flex align-items-center gap-10">
          <i className="icon-check text_success" />
          <p className="fs-14">
            Pickup available at <span className="fw-6">Mumbai Flagship Atelier - Linking Road</span>{" "}
            Usually ready in 24 hours
          </p>
        </div>
        <a
          href="#pickup_available"
          className="text-decoration-underline fs-13"
          onClick={(e) => {
            e.preventDefault();
            onOpenModal("pickup_available");
          }}
        >
          Check availability at other stores
        </a>
      </div>

      {/* Action links */}
      <div className="tf-product-info-extra-link mt-4 pt-3 border-top">
        <a
          href="#compare_color"
          className="tf-product-extra-icon"
          onClick={(e) => {
            e.preventDefault();
            onOpenModal("compare_color");
          }}
        >
          <div className="icon">
            <i className="icon-color-swatch" />
          </div>
          <div className="text fw-6">Compare color</div>
        </a>
        <a
          href="#ask_question"
          className="tf-product-extra-icon"
          onClick={(e) => {
            e.preventDefault();
            onOpenModal("ask_question");
          }}
        >
          <div className="icon">
            <i className="icon-question" />
          </div>
          <div className="text fw-6">Ask a question</div>
        </a>
        <a
          href="#delivery_return"
          className="tf-product-extra-icon"
          onClick={(e) => {
            e.preventDefault();
            onOpenModal("delivery_return");
          }}
        >
          <div className="icon">
            <i className="icon-delivery-time" />
          </div>
          <div className="text fw-6">Delivery &amp; Return</div>
        </a>
        <a
          href="#share_social"
          className="tf-product-extra-icon"
          onClick={(e) => {
            e.preventDefault();
            onOpenModal("share_social");
          }}
        >
          <div className="icon">
            <i className="icon-share" />
          </div>
          <div className="text fw-6">Share</div>
        </a>
      </div>

      {/* Delivery Estimation Box */}
      <div className="tf-product-info-delivery-return mt-4">
        <div className="row">
          <div className="col-xl-6 col-12">
            <div className="tf-product-delivery">
              <div className="icon">
                <i className="icon-delivery-time" />
              </div>
              <p>
                Estimate delivery times: <span className="fw-7">12-26 days</span> (International),{" "}
                <span className="fw-7">3-6 days</span> (India).
              </p>
            </div>
          </div>
          <div className="col-xl-6 col-12">
            <div className="tf-product-delivery">
              <div className="icon">
                <i className="icon-return-order" />
              </div>
              <p>
                Return within <span className="fw-7">30 days</span> of purchase. Duties &amp; taxes
                are non-refundable.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Guarantee Safe Checkout */}
      <div className="tf-product-info-trust-seal mt-4">
        <div className="tf-product-trust-mess">
          <i className="icon-safe" />
          <p className="fw-6">Guarantee Safe Checkout</p>
        </div>
        <div className="tf-payment-list">
          <span className="payment-badge">UPI / Google Pay</span>
          <span className="payment-badge">Net Banking</span>
          <span className="payment-badge">Bespoke Fitting Consult</span>
          <span className="payment-badge">Luxury Atelier Delivery</span>
        </div>
      </div>
    </div>
  );
}
