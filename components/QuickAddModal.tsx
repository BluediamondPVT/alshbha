"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  useCartStore,
  formatINR,
  buildWhatsAppSingleItemUrl,
} from "@/lib/cartStore";
import { useWishlistStore } from "@/lib/wishlistStore";

export interface QuickAddProduct {
  id: string;
  title: string;
  price: number;
  image: string;
  images?: string[];
  sizes: string[];
  url?: string;
  color?: string;
  badge?: string;
  description?: string;
}

interface QuickAddModalProps {
  product: QuickAddProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickAddModal({
  product,
  isOpen,
  onClose,
}: QuickAddModalProps) {
  const { addItem } = useCartStore();
  const { isInWishlist, toggleItem } = useWishlistStore();
  const [selectedSize, setSelectedSize] = useState<string>("S");
  const [quantity, setQuantity] = useState<number>(1);
  const [currentImgIndex, setCurrentImgIndex] = useState<number>(0);
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);

  // Reset state when a new product opens
  useEffect(() => {
    if (!product) return;
    queueMicrotask(() => {
      setSelectedSize(product.sizes && product.sizes.length > 0 ? product.sizes[0] : "S");
      setQuantity(1);
      setCurrentImgIndex(0);
      setShowSizeGuide(false);
    });
  }, [product]);

  // Handle escape key & overflow
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const currentSize =
    selectedSize || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : "S");
  const totalPrice = product.price * quantity;

  const imagesList =
    product.images && product.images.length > 0
      ? product.images
      : [product.image];

  const currentImage = imagesList[currentImgIndex] || product.image;

  const handlePrevImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev === 0 ? imagesList.length - 1 : prev - 1));
  };

  const handleNextImg = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentImgIndex((prev) => (prev === imagesList.length - 1 ? 0 : prev + 1));
  };

  const whatsappUrl = buildWhatsAppSingleItemUrl(
    product.title,
    product.price,
    currentSize,
    quantity
  );

  const handleAddToCart = (e?: React.MouseEvent | React.FormEvent) => {
    if (e) e.preventDefault();
    addItem({
      title: product.title,
      price: product.price,
      size: currentSize,
      qty: quantity,
      image: currentImage,
      url: product.url || "/collections/indo-western",
      color: product.color || "Royal Edition",
    });
    onClose();
  };

  const isWishlisted = product ? isInWishlist(product.id) : false;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!product) return;
    toggleItem({
      id: product.id,
      slug: product.url ? product.url.replace(/^\/products\//, "") : product.id,
      title: product.title,
      price: product.price,
      image: currentImage,
      images: imagesList,
      sizes: product.sizes && product.sizes.length > 0 ? product.sizes : ["S", "M", "L", "XL"],
      colors: product.color ? [product.color] : undefined,
      badge: product.badge,
      description: product.description,
    });
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="modal-backdrop fade show"
        onClick={onClose}
        style={{ zIndex: 1045 }}
      />

      {/* Modal Quick View (matches indo-western.html #quick_view) */}
      <div
        className="modal fade modalDemo popup-quickview show"
        id="quick_view"
        style={{
          display: "block",
          zIndex: 1050,
          background: "rgba(0, 0, 0, 0.65)",
        }}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content position-relative" style={{ borderRadius: "0", background: "#fff" }}>
            <div className="header">
              <span
                className="icon-close icon-close-popup"
                onClick={onClose}
                role="button"
                tabIndex={0}
                aria-label="Close"
                style={{ cursor: "pointer" }}
              />
            </div>

            <div className="wrap">
              {/* Product Media (Left Side) */}
              <div className="tf-product-media-wrap position-relative" style={{ overflow: "hidden", minHeight: "480px" }}>
                <div dir="ltr" className="swiper tf-single-slide h-100 position-relative">
                  <div className="swiper-wrapper h-100">
                    <div className="swiper-slide h-100 d-flex align-items-center justify-content-center">
                      <div className="item w-100 h-100 position-relative">
                        <Image
                          id="quick-view-img"
                          src={currentImage || "/images/logo.png"}
                          alt={product.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 450px"
                          style={{
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Swiper Arrow Prev */}
                  {imagesList.length > 1 && (
                    <div
                      className="button-style-arrow position-absolute"
                      onClick={handlePrevImg}
                      style={{
                        top: "50%",
                        left: "15px",
                        transform: "translateY(-50%)",
                        zIndex: 10,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                      }}
                      title="Previous Image"
                    >
                      <i className="icon icon-arrow-left" style={{ fontSize: "14px", color: "#111" }} />
                    </div>
                  )}

                  {/* Swiper Arrow Next */}
                  {imagesList.length > 1 && (
                    <div
                      className="button-style-arrow position-absolute"
                      onClick={handleNextImg}
                      style={{
                        top: "50%",
                        right: "15px",
                        transform: "translateY(-50%)",
                        zIndex: 10,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                      }}
                      title="Next Image"
                    >
                      <i className="icon icon-arrow-right" style={{ fontSize: "14px", color: "#111" }} />
                    </div>
                  )}
                </div>
              </div>

              {/* Product Info (Right Side) */}
              <div className="tf-product-info-wrap position-relative">
                <div className="tf-product-info-list">
                  {/* Title */}
                  <div className="tf-product-info-title">
                    <h5>
                      <Link
                        id="quick-view-title"
                        className="link"
                        href={product.url || "/collections/indo-western"}
                        onClick={onClose}
                        style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", color: "#111" }}
                      >
                        {product.title}
                      </Link>
                    </h5>
                  </div>

                  {/* Badges & Status */}
                  <div className="tf-product-info-badges">
                    <div className="badges text-uppercase">
                      {product.badge || "BEST SELLER"}
                    </div>
                    <div className="product-status-content">
                      <i className="icon icon-lightning" />
                      <p className="fw-6 fs-13 m-0">Handcrafted royal groom &amp; wedding collection.</p>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="tf-product-info-price mb_18">
                    <div id="quick-view-price" className="price font-weight-700" style={{ fontSize: "24px", color: "#111" }}>
                      {formatINR(product.price)}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="tf-product-description mb_24">
                    <p id="quick-view-desc" className="fs-14 text-muted" style={{ lineHeight: "1.6" }}>
                      {product.description ||
                        "Handcrafted luxury ethnic menswear tailored with fine fabric, exquisite threadwork, and modern royal silhouette."}
                    </p>
                  </div>

                  {/* Variant Picker (Sizes) */}
                  <div className="tf-product-info-variant-picker mb_24">
                    <div className="variant-picker-item">
                      <div className="d-flex justify-content-between align-items-center mb_10">
                        <div className="variant-picker-label fs-14">
                          Size:{" "}
                          <span className="fw-6 variant-picker-label-value" id="quick-view-size-val">
                            {currentSize}
                          </span>
                        </div>
                        <div
                          className="find-size btn-choose-size fw-6 fs-13 text-decoration-underline"
                          style={{ cursor: "pointer", color: "#111" }}
                          onClick={() => setShowSizeGuide(!showSizeGuide)}
                        >
                          {showSizeGuide ? "Hide size guide" : "Find your size"}
                        </div>
                      </div>

                      {/* Size Chart Popup Toggle */}
                      {showSizeGuide && (
                        <div className="p-3 mb-3 bg-light rounded border fs-12">
                          <strong className="d-block mb-2 text-dark">Royal Standard Size Guide (Inches):</strong>
                          <table className="table table-sm table-bordered m-0 text-center bg-white">
                            <thead className="table-light">
                              <tr>
                                <th>Size</th>
                                <th>Chest</th>
                                <th>Waist</th>
                                <th>Shoulder</th>
                                <th>Length</th>
                              </tr>
                            </thead>
                            <tbody>
                              <tr><td>S</td><td>38&quot;</td><td>32&quot;</td><td>17.5&quot;</td><td>29&quot;</td></tr>
                              <tr><td>M</td><td>40&quot;</td><td>34&quot;</td><td>18.0&quot;</td><td>30&quot;</td></tr>
                              <tr><td>L</td><td>42&quot;</td><td>36&quot;</td><td>18.5&quot;</td><td>30.5&quot;</td></tr>
                              <tr><td>XL</td><td>44&quot;</td><td>38&quot;</td><td>19.0&quot;</td><td>31&quot;</td></tr>
                            </tbody>
                          </table>
                        </div>
                      )}

                      <div className="variant-picker-values" id="quick-view-sizes">
                        {(product.sizes && product.sizes.length > 0
                          ? product.sizes
                          : ["S", "M", "L", "XL"]
                        ).map((sz) => (
                          <React.Fragment key={sz}>
                            <input
                              type="radio"
                              name="quick-view-size"
                              id={`quick-size-${sz}`}
                              value={sz}
                              checked={currentSize === sz}
                              onChange={() => setSelectedSize(sz)}
                            />
                            <label
                              className="style-text"
                              htmlFor={`quick-size-${sz}`}
                              data-value={sz}
                              style={{ cursor: "pointer" }}
                            >
                              <p className="m-0">{sz}</p>
                            </label>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper */}
                  <div className="tf-product-info-quantity mb_24">
                    <div className="quantity-title fw-6 fs-14 mb_10">Quantity</div>
                    <div className="wg-quantity">
                      <span
                        className="btn-quantity minus-btn"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        style={{ cursor: "pointer", userSelect: "none" }}
                      >
                        -
                      </span>
                      <input
                        type="text"
                        name="number"
                        value={quantity}
                        id="quick-view-qty"
                        readOnly
                        style={{ textAlign: "center" }}
                      />
                      <span
                        className="btn-quantity plus-btn"
                        onClick={() => setQuantity((q) => q + 1)}
                        style={{ cursor: "pointer", userSelect: "none" }}
                      >
                        +
                      </span>
                    </div>
                  </div>

                  {/* Buy Buttons */}
                  <div className="tf-product-info-buy-button mb_20">
                    <form className="d-flex flex-wrap gap-10 align-items-center" onSubmit={handleAddToCart}>
                      <a
                        href="#"
                        onClick={handleAddToCart}
                        className="tf-btn btn-fill justify-content-center fw-6 fs-16 flex-grow-1 animate-hover-btn btn-add-to-cart"
                        id="quick-view-cart-btn"
                        style={{ height: "48px" }}
                      >
                        <span>Add to cart -&nbsp;</span>
                        <span className="tf-qty-price" id="quick-view-qty-price">
                          {formatINR(totalPrice)}
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={handleToggleWishlist}
                        className={`tf-product-btn-wishlist hover-tooltip box-icon bg_white wishlist btn-icon-action ${
                          isWishlisted ? "active" : ""
                        }`}
                        style={{ width: "48px", height: "48px", border: "1px solid #ddd" }}
                        aria-label={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                      >
                        <span className={`icon icon-heart ${isWishlisted ? "text-danger" : ""}`} />
                        <span className="tooltip">
                          {isWishlisted ? "Remove Wishlist" : "Add to Wishlist"}
                        </span>
                      </button>

                      <div className="w-100 mt-2">
                        <a
                          id="quick-view-purchase-btn"
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btns-full btn-whatsapp-order d-flex align-items-center justify-content-center fw-6 text-white text-decoration-none"
                          style={{
                            background: "#25D366",
                            height: "46px",
                            borderRadius: "4px",
                            fontSize: "14px",
                          }}
                        >
                          <i className="icon icon-whatsapp" style={{ fontSize: "18px", marginRight: "8px" }} />
                          Order via WhatsApp
                        </a>
                      </div>
                    </form>
                  </div>

                  {/* View Full Details Link */}
                  <div>
                    <Link
                      id="quick-view-details-btn"
                      href={product.url || "/collections/indo-western"}
                      onClick={onClose}
                      className="tf-btn fw-6 btn-line"
                      style={{ fontSize: "14px" }}
                    >
                      View full details <i className="icon icon-arrow1-top-left ms-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
