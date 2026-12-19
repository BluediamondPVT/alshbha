"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export default function TestimonialsSection() {
  const testimonials = [
    {
      id: 1,
      rating: 5,
      heading: "Masterful Royal Fit",
      text: "The bullion zardozi embroidery on my wedding sherwani was breathtaking. Everyone at the celebration couldn't stop praising the regal silhouette.",
      author: "Vikram Malhotra",
      location: "Groom, New Delhi",
      productTitle: "Royal Embroidered Silk Sherwani",
      price: "₹44,999",
      image: "https://ecommercephotographyindia.com/assets/img/gallery/main/model/3.jpg",
    },
    {
      id: 2,
      rating: 5,
      heading: "Impeccable Tuxedo Tailoring",
      text: "Ordered our reception bespoke 3-piece tuxedo via WhatsApp. The bespoke measurements process was effortless and the Italian velvet finish was pure luxury.",
      author: "Aditya Singhania",
      location: "Mumbai",
      productTitle: "Midnight Embroidered Tuxedo",
      price: "₹26,999",
      image: "/coat/royal-embroidered-tuxedo.jpg",
    },
    {
      id: 3,
      rating: 5,
      heading: "Distinctive Indo-Western Elegance",
      text: "I was looking for a modern silhouette that still respected royal tradition. Alsh Designer delivered perfection in fabric, stitching, and antique buttons.",
      author: "Karan Joharvi",
      location: "Bengaluru",
      productTitle: "Royal Grace Bespoke Suit",
      price: "₹29,999",
      image: "/coat/royal-grace-luxury-bespoke-suit.jpg",
    },
  ];

  return (
    <section className="flat-spacing-5 flat-testimonial">
      <div className="container">
        <div className="flat-title">
          <span className="title">Groom Testimonials</span>
          <p className="sub-title">Hear what our royal patrons say about their bespoke experience</p>
        </div>

        <div className="wrap-carousel">
          <Swiper
            spaceBetween={30}
            slidesPerView={3}
            breakpoints={{
              0: { slidesPerView: 1, spaceBetween: 15 },
              768: { slidesPerView: 2, spaceBetween: 20 },
              1200: { slidesPerView: 3, spaceBetween: 30 },
            }}
            className="tf-sw-testimonial"
          >
            {testimonials.map((t) => (
              <SwiperSlide key={t.id}>
                <div className="testimonial-item style-column">
                  <div className="rating">
                    {[...Array(t.rating)].map((_, i) => (
                      <i key={i} className="icon-star" />
                    ))}
                  </div>
                  <div className="heading">{t.heading}</div>
                  <div className="text">&ldquo; {t.text} &rdquo;</div>
                  <div className="author">
                    <div className="name">{t.author}</div>
                    <div className="metas">{t.location}</div>
                  </div>
                  <div className="product">
                    <div className="image">
                      <Link href="/collections/mens-wear">
                        <Image
                          src={t.image}
                          alt={t.productTitle}
                          width={70}
                          height={90}
                          style={{ objectFit: "cover" }}
                        />
                      </Link>
                    </div>
                    <div className="content-wrap">
                      <div className="product-title">
                        <Link href="/collections/mens-wear">{t.productTitle}</Link>
                      </div>
                      <div className="price">{t.price}</div>
                    </div>
                    <Link href="/collections/mens-wear">
                      <i className="icon-arrow1-top-left" />
                    </Link>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </section>
  );
}
