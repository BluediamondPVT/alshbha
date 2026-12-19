"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

interface HotspotItem {
  id: string;
  top: string;
  left: string;
  title: string;
  price: string;
  image: string;
  url: string;
}

export default function LookbookSection() {
  const [activePin, setActivePin] = useState<string | null>(null);

  const togglePin = (id: string) => {
    setActivePin((prev) => (prev === id ? null : id));
  };

  const slide1Pins: HotspotItem[] = [
    {
      id: "pin-1-1",
      top: "43%",
      left: "51%",
      title: "Royal Embroidered Silk Sherwani",
      price: "₹38,000",
      image: "/images/shop/products/sherwani-royal.jpg",
      url: "/collections/sherwani",
    },
    {
      id: "pin-1-2",
      top: "61%",
      left: "44%",
      title: "Embroidered Royal Silk Stole",
      price: "₹7,500",
      image: "/images/shop/products/sherwani-stole.jpg",
      url: "/collections/sherwani",
    },
  ];

  const slide2Pins: HotspotItem[] = [
    {
      id: "pin-2-1",
      top: "36%",
      left: "51%",
      title: "Velvet Indo-Western Achkan",
      price: "₹29,500",
      image: "/images/shop/products/indowestern-jacket.jpg",
      url: "/collections/indo-western",
    },
    {
      id: "pin-2-2",
      top: "72%",
      left: "56%",
      title: "Tailored Silk Blend Trousers",
      price: "₹6,500",
      image: "/images/shop/products/indowestern-trousers.jpg",
      url: "/collections/indo-western",
    },
  ];

  return (
    <section className="flat-spacing-6">
      <div className="flat-title">
        <span className="title">Shop the Look</span>
        <p className="sub-title">
          Inspire and let yourself be inspired by our royal Sherwani &amp; Indo-Western wedding collection.
        </p>
      </div>

      <div className="container-full">
        <div className="row g-0">
          {/* Lookbook 1 */}
          <div className="col-md-6 col-12">
            <div className="wrap-lookbook lookbook-1 position-relative overflow-hidden">
              <div className="image">
                <Image
                  src="/images/shop/file/lookbook-sherwani.jpg"
                  alt="Royal Wedding Sherwani Collection"
                  width={900}
                  height={1100}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
              </div>

              {slide1Pins.map((pin) => (
                <div
                  key={pin.id}
                  className="lookbook-item"
                  style={{ position: "absolute", top: pin.top, left: pin.left, zIndex: 10 }}
                >
                  <div className="inner">
                    <button
                      type="button"
                      className="tf-pin-btn"
                      onClick={() => togglePin(pin.id)}
                      aria-label={pin.title}
                    >
                      <span />
                    </button>

                    {activePin === pin.id && (
                      <div
                        className="lookbook-product"
                        style={{
                          position: "absolute",
                          bottom: "100%",
                          left: "50%",
                          transform: "translateX(-50%)",
                          marginBottom: "12px",
                          background: "#ffffff",
                          borderRadius: "8px",
                          padding: "12px",
                          boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
                          width: "220px",
                          zIndex: 20,
                        }}
                      >
                        <Link href={pin.url} className="image d-block mb-2">
                          <Image
                            src={pin.image}
                            alt={pin.title}
                            width={196}
                            height={120}
                            style={{
                              width: "100%",
                              height: "120px",
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                        </Link>
                        <div className="product-title" style={{ fontSize: "13px", fontWeight: 600 }}>
                          <Link href={pin.url}>{pin.title}</Link>
                        </div>
                        <div className="price fw-6" style={{ color: "#9C7224", fontSize: "14px" }}>
                          {pin.price}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lookbook 2 */}
          <div className="col-md-6 col-12">
            <div className="wrap-lookbook lookbook-2 position-relative overflow-hidden">
              <div className="image">
                <Image
                  src="/images/shop/file/lookbook-indowestern.jpg"
                  alt="Designer Indo-Western Collection"
                  width={900}
                  height={1100}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ width: "100%", height: "auto", display: "block" }}
                />
              </div>

              {slide2Pins.map((pin) => (
                <div
                  key={pin.id}
                  className="lookbook-item"
                  style={{ position: "absolute", top: pin.top, left: pin.left, zIndex: 10 }}
                >
                  <div className="inner">
                    <button
                      type="button"
                      className="tf-pin-btn"
                      onClick={() => togglePin(pin.id)}
                      aria-label={pin.title}
                    >
                      <span />
                    </button>

                    {activePin === pin.id && (
                      <div
                        className="lookbook-product"
                        style={{
                          position: "absolute",
                          bottom: "100%",
                          left: "50%",
                          transform: "translateX(-50%)",
                          marginBottom: "12px",
                          background: "#ffffff",
                          borderRadius: "8px",
                          padding: "12px",
                          boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
                          width: "220px",
                          zIndex: 20,
                        }}
                      >
                        <Link href={pin.url} className="image d-block mb-2">
                          <Image
                            src={pin.image}
                            alt={pin.title}
                            width={196}
                            height={120}
                            style={{
                              width: "100%",
                              height: "120px",
                              objectFit: "cover",
                              borderRadius: "4px",
                            }}
                          />
                        </Link>
                        <div className="product-title" style={{ fontSize: "13px", fontWeight: 600 }}>
                          <Link href={pin.url}>{pin.title}</Link>
                        </div>
                        <div className="price fw-6" style={{ color: "#9C7224", fontSize: "14px" }}>
                          {pin.price}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
