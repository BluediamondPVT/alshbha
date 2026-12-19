"use client";

import React from "react";
import Image from "next/image";
import { Product } from "@/lib/catalog";
import { formatINR } from "@/lib/cartStore";

interface StickyATCBarProps {
  product: Product;
  selectedSize: string;
  onSelectSize: (size: string) => void;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  showStickyBar: boolean;
  onAddToCart: (e: React.MouseEvent) => void;
  whatsappUrl: string;
}

export default function StickyATCBar({
  product,
  selectedSize,
  onSelectSize,
  quantity,
  onQuantityChange,
  showStickyBar,
  onAddToCart,
  whatsappUrl,
}: StickyATCBarProps) {
  return (
    <div className={`tf-sticky-btn-atc ${showStickyBar ? "show" : ""}`}>
      <style>{`
        @media (max-width: 767px) {
          .tf-sticky-btn-atc {
            bottom: 67px !important;
            padding: 6px 0 !important;
            background: #ffffff !important;
            box-shadow: 0 -4px 15px rgba(0,0,0,0.08) !important;
            z-index: 150 !important;
          }
          .tf-sticky-btn-atc .container {
            padding-left: 8px !important;
            padding-right: 8px !important;
            max-width: 100% !important;
          }
          .tf-sticky-btn-atc .tf-height-observer {
            padding: 0 !important;
          }
          .tf-sticky-btn-atc .tf-sticky-atc-infos {
            width: 100% !important;
          }
          .tf-sticky-btn-atc .tf-sticky-atc-infos form {
            width: 100% !important;
            gap: 5px !important;
            flex-direction: column !important;
          }
          .tf-sticky-btn-atc .tf-sticky-atc-variant-price {
            width: 100% !important;
            margin-bottom: 2px !important;
          }
          .tf-sticky-btn-atc .tf-sticky-atc-variant-price .tf-select {
            width: 100% !important;
            height: 34px !important;
            font-size: 12px !important;
            padding: 0 8px !important;
          }
          .tf-sticky-btn-atc .tf-sticky-atc-btns {
            width: 100% !important;
            display: flex !important;
            gap: 6px !important;
            align-items: center !important;
            justify-content: space-between !important;
            flex-wrap: nowrap !important;
          }
          .tf-sticky-btn-atc .tf-product-info-quantity {
            flex-shrink: 0 !important;
          }
          .tf-sticky-btn-atc .wg-quantity {
            width: 78px !important;
            min-width: 78px !important;
            max-width: 78px !important;
            height: 42px !important;
            border-radius: 4px !important;
            display: flex !important;
            align-items: center !important;
          }
          .tf-sticky-btn-atc .wg-quantity .btn-quantity {
            width: 24px !important;
            font-size: 16px !important;
            line-height: 42px !important;
            padding: 0 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
          }
          .tf-sticky-btn-atc .wg-quantity input {
            width: 30px !important;
            height: 42px !important;
            font-size: 13px !important;
            padding: 0 !important;
            text-align: center !important;
          }
          .tf-sticky-btn-atc .tf-btn.btn-add-to-cart {
            min-width: 0 !important;
            flex: 1 1 auto !important;
            height: 42px !important;
            line-height: 42px !important;
            padding: 0 8px !important;
            font-size: 13px !important;
            white-space: nowrap !important;
            border-radius: 4px !important;
          }
          .tf-sticky-btn-atc .btn-order-whatsapp-sticky {
            height: 42px !important;
            padding: 0 10px !important;
            font-size: 13px !important;
            flex-shrink: 0 !important;
            white-space: nowrap !important;
            border-radius: 4px !important;
            gap: 4px !important;
          }
        }
      `}</style>
      <div className="container">
        <div className="tf-height-observer w-100 d-flex align-items-center">
          <div className="tf-sticky-atc-product d-flex align-items-center">
            <div className="tf-sticky-atc-img" style={{ position: "relative" }}>
              <Image
                src={product.images[0] || "/images/logo.png"}
                alt={product.title}
                fill
                sizes="60px"
                style={{ objectFit: "cover", borderRadius: "50%" }}
              />
            </div>
            <div className="tf-sticky-atc-title fw-5 d-xl-block d-none">{product.title}</div>
          </div>
          <div className="tf-sticky-atc-infos">
            <form onSubmit={(e) => e.preventDefault()}>
              <div className="tf-sticky-atc-variant-price text-center">
                <select
                  className="tf-select"
                  value={selectedSize}
                  onChange={(e) => onSelectSize(e.target.value)}
                >
                  {product.sizes.map((sz) => (
                    <option key={sz} value={sz}>
                      {product.colors?.[0] || "Royal Navy & Gold"} / {sz} - {formatINR(product.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="tf-sticky-atc-btns">
                <div className="tf-product-info-quantity">
                  <div className="wg-quantity">
                    <span
                      className="btn-quantity minus-btn"
                      onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                    >
                      -
                    </span>
                    <input type="text" name="number" value={quantity} readOnly />
                    <span
                      className="btn-quantity plus-btn"
                      onClick={() => onQuantityChange(quantity + 1)}
                    >
                      +
                    </span>
                  </div>
                </div>
                <a
                  href="#"
                  onClick={onAddToCart}
                  className="tf-btn btn-fill radius-3 justify-content-center fw-6 fs-14 flex-grow-1 animate-hover-btn btn-add-to-cart"
                >
                  <span>Add to cart</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success radius-3 justify-content-center fw-6 fs-14 text-white d-flex align-items-center gap-6 px-3 btn-order-whatsapp-sticky"
                  style={{ backgroundColor: "#25D366", borderColor: "#25D366", height: "48px" }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.016-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.707 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232" />
                  </svg>
                  <span className="d-none d-sm-inline">Order via WhatsApp</span>
                  <span className="d-inline d-sm-none">WhatsApp</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
