"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Product } from "@/lib/catalog";
import { formatINR } from "@/lib/cartStore";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

interface RelatedProductsProps {
  products: Product[];
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (!products || products.length === 0) return null;

  return (
    <section className="flat-spacing-1 pt_0">
      <div className="container">
        <div className="flat-title">
          <span className="title">People Also Bought</span>
        </div>
        <Swiper
          modules={[Navigation, Pagination]}
          spaceBetween={30}
          slidesPerView={4}
          breakpoints={{
            0: { slidesPerView: 2, spaceBetween: 15 },
            768: { slidesPerView: 3, spaceBetween: 20 },
            1150: { slidesPerView: 4, spaceBetween: 30 },
          }}
          pagination={{ clickable: true }}
          className="tf-sw-product-sell"
        >
          {products.map((rel) => (
            <SwiperSlide key={rel.id}>
              <div className="card-product">
                <div className="card-product-wrapper">
                  <Link href={`/products/${rel.slug}`} className="product-img">
                    <Image
                      className="img-product"
                      src={rel.images[0] || "/images/logo.png"}
                      alt={rel.title}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      style={{ objectFit: "cover" }}
                    />
                    {rel.images[1] && (
                      <Image
                        className="img-hover"
                        src={rel.images[1]}
                        alt={rel.title}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        style={{ objectFit: "cover" }}
                      />
                    )}
                  </Link>
                  <div className="size-list">
                    {rel.sizes.map((s) => (
                      <span key={s}>{s}</span>
                    ))}
                  </div>
                </div>
                <div className="card-product-info">
                  <Link href={`/products/${rel.slug}`} className="title link">
                    {rel.title}
                  </Link>
                  <span className="price">{formatINR(rel.price)}</span>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
