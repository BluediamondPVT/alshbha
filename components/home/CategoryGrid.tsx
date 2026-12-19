"use client";

import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";

export interface DynamicCategoryItem {
  id: string;
  name: string;
  slug: string;
  subtitle?: string | null;
  bannerImg?: string | null;
  _count?: { products: number };
}

interface CategoryGridProps {
  initialCategories?: DynamicCategoryItem[];
}

const DEFAULT_CATEGORY_IMAGES: Record<string, string> = {
  sherwani: "/images/shop/file/lookbook-sherwani.jpg",
  "tuxedo-sets": "/coat/royal-embroidered-tuxedo.jpg",
  "indo-western": "/images/shop/file/lookbook-indowestern.jpg",
  "bandi-sets": "/sherwani/Floral Nehru Jacket with Dress-Inspired Stitch.jpg",
  "suits-blazers": "/coat/royal-grace-luxury-bespoke-suit.jpg",
};

export default function CategoryGrid({ initialCategories = [] }: CategoryGridProps) {
  const swiperRef = useRef<SwiperType | null>(null);

  const [categories, setCategories] = React.useState<DynamicCategoryItem[]>(initialCategories);

  React.useEffect(() => {
    if (initialCategories.length === 0) {
      fetch("/api/categories")
        .then((res) => res.json())
        .then((data) => {
          if (data.success && Array.isArray(data.categories)) {
            setCategories(data.categories);
          }
        })
        .catch((err) => console.warn("Failed to load categories:", err));
    }
  }, [initialCategories]);

  // Filter out sale for the category slider (sale has its own dedicated countdown/banner)
  const displayCategories = categories
    .filter((cat) => cat.slug !== "sale")
    .map((cat) => ({
      title: cat.name,
      href: `/collections/${cat.slug}`,
      image:
        cat.bannerImg ||
        DEFAULT_CATEGORY_IMAGES[cat.slug] ||
        "/images/shop/file/lookbook-sherwani.jpg",
      count: cat._count?.products,
      alt: `${cat.name} luxury bespoke menswear collection`,
    }));

  return (
    <section className="flat-spacing-4 flat-categorie">
      <div className="container-full">
        <div className="flat-title-v2">
          <div className="box-sw-navigation">
            <div
              className="nav-sw nav-next-slider"
              role="button"
              tabIndex={0}
              aria-label="Previous category"
              onClick={() => swiperRef.current?.slidePrev()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") swiperRef.current?.slidePrev();
              }}
            >
              <span className="icon icon-arrow-left" />
            </div>
            <div
              className="nav-sw nav-prev-slider"
              role="button"
              tabIndex={0}
              aria-label="Next category"
              onClick={() => swiperRef.current?.slideNext()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") swiperRef.current?.slideNext();
              }}
            >
              <span className="icon icon-arrow-right" />
            </div>
          </div>
          <span className="text-3 fw-7 text-uppercase title">SHOP BY CATEGORIES</span>
        </div>

        <div className="row">
          <div className="col-xl-9 col-lg-8 col-md-8">
            <Swiper
              spaceBetween={30}
              slidesPerView={3}
              breakpoints={{
                0: { slidesPerView: 1.5, spaceBetween: 15 },
                576: { slidesPerView: 2, spaceBetween: 20 },
                992: { slidesPerView: 3, spaceBetween: 30 },
              }}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              className="tf-sw-collection"
            >
              {displayCategories.map((cat, idx) => (
                <SwiperSlide key={idx}>
                  <div className="collection-item style-left hover-img">
                    <div className="collection-inner">
                      <Link
                        href={cat.href}
                        className="collection-image img-style"
                        style={{ position: "relative", aspectRatio: "3 / 4" }}
                      >
                        <Image
                          src={cat.image || "/images/shop/file/lookbook-sherwani.jpg"}
                          alt={cat.alt}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          style={{ objectFit: "cover" }}
                        />
                      </Link>
                      <div className="collection-content">
                        <Link href={cat.href} className="tf-btn collection-title hover-icon fs-15">
                          <span>{cat.title}</span>
                          <i className="icon icon-arrow1-top-left" />
                        </Link>
                        {typeof cat.count === "number" && (
                          <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.7)", marginTop: "4px" }}>
                            {cat.count} {cat.count === 1 ? "Piece" : "Pieces"}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          <div className="col-xl-3 col-lg-4 col-md-4">
            <div className="discovery-new-item groom-discovery">
              <span className="groom-discovery__eyebrow">The Groom&apos;s Edit</span>
              <h5>
                Own every
                <br />
                wedding moment.
              </h5>
              <p>Distinctive looks for every celebration, from the haldi to the reception.</p>
              <div className="groom-discovery__tags" aria-label="Featured collections">
                <span>Sherwani</span>
                <span>Tuxedo</span>
                <span>Indo-Western</span>
              </div>
              <Link className="groom-discovery__cta" href="/collections/mens-wear">
                <span>Explore collection</span>
                <i className="icon-arrow1-top-left" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
