"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatINR } from "@/lib/cartStore";
import { useWishlistStore } from "@/lib/wishlistStore";
import QuickAddModal, { QuickAddProduct } from "@/components/QuickAddModal";
import { Product } from "@/lib/catalog";
import { useMounted } from "@/lib/useMounted";

interface BestSellerGridProps {
  initialProducts?: Product[];
}

export default function BestSellerGrid({ initialProducts = [] }: BestSellerGridProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [selectedProduct, setSelectedProduct] = useState<QuickAddProduct | null>(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(8);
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

  useEffect(() => {
    if (initialProducts.length === 0) {
      fetch("/api/products")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.products)) {
            setProducts(data.products);
          }
        })
        .catch((err) => console.warn("Error fetching best sellers:", err));
    }
  }, [initialProducts]);

  const handleQuickAdd = (product: Product) => {
    setSelectedProduct({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images[0] || "/images/logo.png",
      images: product.images,
      sizes: product.sizes || ["38", "40", "42", "44"],
      url: `/products/${product.slug}`,
      color: product.colors?.[0] || product.badge || "Royal Edit",
      badge: product.badge || "BEST SELLER",
      description:
        product.description ||
        product.shortDesc ||
        "Handcrafted luxury ethnic menswear tailored with fine fabric, exquisite threadwork, and modern royal silhouette.",
    });
    setIsQuickAddOpen(true);
  };

  return (
    <>
      <QuickAddModal
        product={selectedProduct}
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
      />

      <section className="flat-spacing-5 pt_0 flat-seller">
        <div className="container">
          <div className="flat-title">
            <span className="title">Royal Groom Collection</span>
            <p className="sub-title">
              Handpicked sherwanis, formal suits and festive sets for every wedding celebration
            </p>
          </div>

          <div className="grid-layout wrapper-shop" data-grid="grid-4">
            {products.slice(0, visibleCount).map((item) => {
              const primaryImg = item.images?.[0] || "/images/logo.png";
              const hoverImg = item.images?.[1] || primaryImg;

              return (
                <div key={item.id} className="card-product" style={{ display: "block" }}>
                  <div className="card-product-wrapper">
                    <Link
                      href={`/products/${item.slug}`}
                      className="product-img"
                    >
                      <Image
                        className="img-product"
                        src={primaryImg}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        style={{ objectFit: "cover" }}
                      />
                      <Image
                        className="img-hover"
                        src={hoverImg}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        style={{ objectFit: "cover" }}
                      />
                    </Link>

                    <div className="list-product-btn">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        className="box-icon bg_white quick-add tf-btn-loading"
                        aria-label="Quick Add"
                        style={{ border: "none", cursor: "pointer" }}
                      >
                        <span className="icon icon-bag" />
                        <span className="tooltip">Quick Add</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleToggleWishlist(e, item)}
                        className={`box-icon bg_white wishlist btn-icon-action ${
                          mounted && isInWishlist(item.id) ? "active" : ""
                        }`}
                        aria-label={
                          mounted && isInWishlist(item.id)
                            ? "Remove from Wishlist"
                            : "Add to Wishlist"
                        }
                        style={{ border: "none", cursor: "pointer" }}
                      >
                        <span
                          className={`icon icon-heart ${
                            mounted && isInWishlist(item.id) ? "text-danger" : ""
                          }`}
                        />
                        <span className="tooltip">
                          {mounted && isInWishlist(item.id)
                            ? "Remove Wishlist"
                            : "Add to Wishlist"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(item)}
                        className="box-icon bg_white quickview tf-btn-loading"
                        aria-label="Quick View"
                        style={{ border: "none", cursor: "pointer" }}
                      >
                        <span className="icon icon-view" />
                        <span className="tooltip">Quick View</span>
                      </button>
                    </div>

                    {item.sizes && item.sizes.length > 0 && (
                      <div className="size-list">
                        {item.sizes.map((sz) => (
                          <span key={sz}>{sz}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="card-product-info">
                    <Link
                      href={`/products/${item.slug}`}
                      className="title link"
                    >
                      {item.title}
                    </Link>
                    <span className="price">{formatINR(item.price)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {visibleCount < products.length && (
            <div className="tf-pagination-wrap view-more-button text-center" style={{ marginTop: "40px" }}>
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => Math.min(prev + 4, products.length))}
                className="tf-btn-loading tf-loading-default style-2 btn-loadmore"
                style={{ cursor: "pointer" }}
              >
                <span className="text">Load more</span>
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
