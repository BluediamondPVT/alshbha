"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/lib/catalog";
import { formatINR } from "@/lib/cartStore";
import { useWishlistStore } from "@/lib/wishlistStore";
import { useMounted } from "@/lib/useMounted";
import { LayoutType } from "./CollectionControls";

interface ProductGridProps {
  products: Product[];
  layout: LayoutType;
  onQuickAdd: (product: Product) => void;
  onResetAll: () => void;
}

export default function ProductGrid({
  products,
  layout,
  onQuickAdd,
  onResetAll,
}: ProductGridProps) {
  const mounted = useMounted();
  const { isInWishlist, toggleItem } = useWishlistStore();

  const handleToggleWishlist = (e: React.MouseEvent, item: Product) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem({
      id: item.id,
      slug: item.slug,
      title: item.title,
      price: item.price,
      originalPrice: item.originalPrice,
      image: item.images?.[0] || "/images/shop/products/sherwani-royal.jpg",
      images: item.images || [],
      sizes: item.sizes || ["38", "40", "42"],
      colors: item.colors,
      badge: item.badge,
      shortDesc: item.shortDesc,
      description: item.description,
      categorySlug: item.category,
      categoryName: item.categoryName,
    });
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="icon icon-bag" style={{ fontSize: "48px", color: "#ccc" }} />
        <h4 className="mt-3">No products match your selected filters.</h4>
        <button
          type="button"
          onClick={onResetAll}
          className="tf-btn btn-fill radius-3 mt-3"
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  if (layout === "list") {
    return (
      <div className="tf-list-layout wrapper-shop" id="listLayout">
        {products.map((item) => (
          <div
            key={item.id}
            className="loadItem card-product list-layout"
            data-availability="In stock"
            data-brand="Alsh Designer"
          >
            <div className="card-product-wrapper">
              <Link href={`/products/${item.slug}`} className="product-img">
                <Image
                  className="img-product"
                  src={item.images[0] || "/images/logo.png"}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  style={{ objectFit: "cover" }}
                />
                <Image
                  className="img-hover"
                  src={item.images[1] || item.images[0] || "/images/logo.png"}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  style={{ objectFit: "cover" }}
                />
              </Link>
              {item.badge && (
                <div className="on-sale-wrap">
                  <span className="on-sale-item">{item.badge}</span>
                </div>
              )}
            </div>
            <div className="card-product-info">
              <Link href={`/products/${item.slug}`} className="title link">
                {item.title}
              </Link>
              <span className="price current-price">{formatINR(item.price)}</span>
              <p className="description">{item.description || item.shortDesc}</p>
              <div className="size-list">
                {item.sizes.map((sz) => (
                  <span key={sz} className="size-item">
                    {sz}
                  </span>
                ))}
              </div>
              <div className="list-product-btn">
                <a
                  href="#quick_add"
                  onClick={(e) => {
                    e.preventDefault();
                    onQuickAdd(item);
                  }}
                  className="box-icon quick-add style-3 hover-tooltip"
                >
                  <span className="icon icon-bag" />
                  <span className="tooltip">Quick add</span>
                </a>
                <a
                  href="#wishlist"
                  onClick={(e) => handleToggleWishlist(e, item)}
                  className={`box-icon wishlist style-3 hover-tooltip ${mounted && isInWishlist(item.id) ? "active" : ""}`}
                  aria-label={mounted && isInWishlist(item.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <span className={`icon icon-heart ${mounted && isInWishlist(item.id) ? "text-danger" : ""}`} />
                  <span className="tooltip">{mounted && isInWishlist(item.id) ? "Remove Wishlist" : "Add to Wishlist"}</span>
                </a>
                <a
                  href="#quick_view"
                  onClick={(e) => {
                    e.preventDefault();
                    onQuickAdd(item);
                  }}
                  className="box-icon quickview style-3 hover-tooltip"
                >
                  <span className="icon icon-view" />
                  <span className="tooltip">Quick view</span>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`tf-grid-layout wrapper-shop ${layout}`} id="gridLayout">
      {products.map((item) => (
        <div
          key={item.id}
          className="loadItem card-product grid"
          data-availability="In stock"
          data-brand="Alsh Designer"
        >
          <div className="card-product-wrapper">
            <Link href={`/products/${item.slug}`} className="product-img">
              <Image
                className="img-product"
                src={item.images[0] || "/images/logo.png"}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                style={{ objectFit: "cover" }}
              />
              <Image
                className="img-hover"
                src={item.images[1] || item.images[0] || "/images/logo.png"}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                style={{ objectFit: "cover" }}
              />
            </Link>
            {item.badge && (
              <div className="on-sale-wrap">
                <span className="on-sale-item">{item.badge}</span>
              </div>
            )}
            <div className="list-product-btn">
              <a
                href="#quick_add"
                onClick={(e) => {
                  e.preventDefault();
                  onQuickAdd(item);
                }}
                className="box-icon bg_white quick-add tf-btn-loading"
              >
                <span className="icon icon-bag" />
                <span className="tooltip">Quick Add</span>
              </a>
              <a
                href="#wishlist"
                onClick={(e) => handleToggleWishlist(e, item)}
                className={`box-icon bg_white wishlist btn-icon-action ${mounted && isInWishlist(item.id) ? "active" : ""}`}
                aria-label={mounted && isInWishlist(item.id) ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <span className={`icon icon-heart ${mounted && isInWishlist(item.id) ? "text-danger" : ""}`} />
                <span className="tooltip">{mounted && isInWishlist(item.id) ? "Remove Wishlist" : "Add to Wishlist"}</span>
              </a>
              <a
                href="#quick_view"
                onClick={(e) => {
                  e.preventDefault();
                  onQuickAdd(item);
                }}
                className="box-icon bg_white quickview tf-btn-loading"
              >
                <span className="icon icon-view" />
                <span className="tooltip">Quick View</span>
              </a>
            </div>
            <div className="size-list">
              {item.sizes.map((sz) => (
                <span key={sz} className="size-item">
                  {sz}
                </span>
              ))}
            </div>
          </div>
          <div className="card-product-info">
            <Link href={`/products/${item.slug}`} className="title link">
              {item.title}
            </Link>
            <span className="price">{formatINR(item.price)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
