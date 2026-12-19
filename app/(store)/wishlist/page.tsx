"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatINR } from "@/lib/cartStore";
import { useWishlistStore, WishlistItem } from "@/lib/wishlistStore";
import { useMounted } from "@/lib/useMounted";
import QuickAddModal, { type QuickAddProduct } from "@/components/QuickAddModal";

export default function WishlistPage() {
  const mounted = useMounted();
  const { items, removeItem, clearWishlist } = useWishlistStore();
  const [quickAddProduct, setQuickAddProduct] = useState<QuickAddProduct | null>(null);

  const handleOpenQuickAdd = (p: WishlistItem) => {
    setQuickAddProduct({
      id: p.id,
      title: p.title,
      price: p.price,
      image: p.image,
      images: p.images && p.images.length > 0 ? p.images : [p.image],
      sizes: p.sizes && p.sizes.length > 0 ? p.sizes : ["38", "40", "42", "44"],
      url: `/products/${p.slug}`,
      color: p.colors?.[0] || "Royal Edition",
      badge: p.badge || "BESPOKE",
      description: p.description || p.shortDesc,
    });
  };

  const wishlistItems = mounted ? items : [];

  return (
    <div className="alsh-wishlist-page">
      {/* Page Title Banner */}
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">Your Royal Wishlist</div>
          <p className="text-center text-muted mt-1 fs-14">
            Curated bespoke groom &amp; bridal masterpieces saved for your special day
          </p>
        </div>
      </div>

      <section className="flat-spacing-2">
        <div className="container">
          {!mounted ? (
            <div className="text-center py-5 my-5">
              <div className="spinner-border text-dark" role="status" style={{ width: "2.5rem", height: "2.5rem" }}>
                <span className="visually-hidden">Loading atelier creations...</span>
              </div>
            </div>
          ) : wishlistItems.length === 0 ? (
            <div className="text-center py-5 my-5">
              <div
                className="d-inline-flex align-items-center justify-content-center mb-4 rounded-circle"
                style={{
                  width: "80px",
                  height: "80px",
                  background: "rgba(197, 160, 89, 0.12)",
                  color: "#c5a059",
                }}
              >
                <i className="icon icon-heart" style={{ fontSize: "36px" }} />
              </div>
              <h4 className="mb-2 fw-6">Your Wishlist is Empty</h4>
              <p className="text-muted mb-4 max-w-500 mx-auto" style={{ maxWidth: "480px" }}>
                You haven&apos;t saved any heirloom garments yet. Explore our bespoke sherwanis, royal indo-westerns, and designer kurtas to begin curation.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <Link
                  href="/collections/sherwani"
                  className="tf-btn btn-fill radius-3"
                  style={{ backgroundColor: "#171513", borderColor: "#171513" }}
                >
                  Explore Sherwanis
                </Link>
                <Link
                  href="/collections/indo-western"
                  className="tf-btn btn-outline-dark radius-3"
                >
                  Indo-Western Atelier
                </Link>
                <Link
                  href="/collections/kurta-sets"
                  className="tf-btn btn-outline-dark radius-3"
                >
                  Kurta Sets
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Header Bar */}
              <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 pb-3 border-bottom">
                <div className="fs-15 fw-5 text-dark">
                  Showing <span className="fw-7">{wishlistItems.length}</span>{" "}
                  {wishlistItems.length === 1 ? "heirloom piece" : "heirloom pieces"}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Are you sure you want to clear your entire wishlist?")) {
                      clearWishlist();
                    }
                  }}
                  className="btn btn-link text-muted p-0 text-decoration-none fs-14 hover-text-danger d-flex align-items-center gap-1"
                >
                  <i className="icon icon-delete" /> Clear All
                </button>
              </div>

              {/* Grid of Wishlist Items */}
              <div className="grid-layout wrapper-shop" data-grid="grid-4">
                {wishlistItems.map((p) => {
                  const firstImg = p.image || p.images?.[0] || "/images/shop/products/sherwani-royal.jpg";
                  const hoverImg = p.images?.[1] || firstImg;

                  return (
                    <div key={p.id} className="card-product">
                      <div className="card-product-wrapper">
                        <Link href={`/products/${p.slug}`} className="product-img">
                          <Image
                            className="img-product"
                            src={firstImg}
                            alt={p.title}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            style={{ objectFit: "cover" }}
                          />
                          <Image
                            className="img-hover"
                            src={hoverImg}
                            alt={p.title}
                            fill
                            sizes="(max-width: 768px) 50vw, 25vw"
                            style={{ objectFit: "cover" }}
                          />
                        </Link>
                        {p.badge && (
                          <div className="on-sale-wrap">
                            <span className="on-sale-item">{p.badge}</span>
                          </div>
                        )}
                        <div className="list-product-btn type-wishlist">
                          <button
                            type="button"
                            onClick={() => removeItem(p.id)}
                            className="box-icon bg_white wishlist"
                            title="Remove from Wishlist"
                            aria-label="Remove from Wishlist"
                            style={{ border: "none", cursor: "pointer" }}
                          >
                            <span className="icon icon-delete" />
                          </button>
                        </div>
                        {p.sizes && p.sizes.length > 0 && (
                          <div className="size-list">
                            <span>{p.sizes.slice(0, 4).join(" ")}</span>
                          </div>
                        )}
                      </div>
                      <div className="card-product-info">
                        <Link href={`/products/${p.slug}`} className="title link">
                          {p.title}
                        </Link>
                        <div className="d-flex align-items-center gap-2 mt-1">
                          <span className="price font-weight-600">{formatINR(p.price)}</span>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <span className="compare-at-price text-muted text-decoration-line-through fs-13">
                              {formatINR(p.originalPrice)}
                            </span>
                          )}
                        </div>
                        <div className="mt-3">
                          <button
                            type="button"
                            onClick={() => handleOpenQuickAdd(p)}
                            className="tf-btn btn-outline-dark radius-3 w-100 justify-content-center"
                            style={{ fontSize: "12px", padding: "8px 12px" }}
                          >
                            Quick Order &bull; Sizing
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {quickAddProduct && (
        <QuickAddModal
          product={quickAddProduct}
          isOpen={!!quickAddProduct}
          onClose={() => setQuickAddProduct(null)}
        />
      )}
    </div>
  );
}
