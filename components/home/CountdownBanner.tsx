"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export default function CountdownBanner() {
  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 14,
    mins: 25,
    secs: 48,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.secs > 0) return { ...prev, secs: prev.secs - 1 };
        if (prev.mins > 0) return { ...prev, mins: 59, secs: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, mins: 59, secs: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, mins: 59, secs: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="tf-hero-image-liquid position-relative" style={{ overflow: "hidden" }}>
      <Image
        src="/images/slider/banner-countdown.png"
        alt="Royal Clearance Offers"
        fill
        sizes="100vw"
        style={{ objectFit: "cover" }}
      />
      <div className="box-content">
        <div className="container">
          <h2 className="heading text-white">Bespoke Wedding Offers</h2>
          <p className="text-white mb-20">Reserve Handcrafted Pieces Before Celebration Slots Close</p>
          <div className="tf-countdown mb-25">
            <div className="d-flex gap-15 justify-content-center text-white">
              <div className="countdown-box text-center">
                <span className="fs-32 fw-7">{String(timeLeft.days).padStart(2, "0")}</span>
                <span className="d-block fs-11 text-uppercase">Days</span>
              </div>
              <span className="fs-32">:</span>
              <div className="countdown-box text-center">
                <span className="fs-32 fw-7">{String(timeLeft.hours).padStart(2, "0")}</span>
                <span className="d-block fs-11 text-uppercase">Hours</span>
              </div>
              <span className="fs-32">:</span>
              <div className="countdown-box text-center">
                <span className="fs-32 fw-7">{String(timeLeft.mins).padStart(2, "0")}</span>
                <span className="d-block fs-11 text-uppercase">Mins</span>
              </div>
              <span className="fs-32">:</span>
              <div className="countdown-box text-center">
                <span className="fs-32 fw-7">{String(timeLeft.secs).padStart(2, "0")}</span>
                <span className="d-block fs-11 text-uppercase">Secs</span>
              </div>
            </div>
          </div>
          <Link
            href="/collections/sale"
            className="tf-btn btn-fill btn-md animate-hover-btn radius-3"
            style={{ padding: "14px 32px" }}
          >
            Explore Clearance Edit — Under ₹4,000
          </Link>
        </div>
      </div>
    </section>
  );
}
