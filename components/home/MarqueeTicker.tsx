"use client";

import React from "react";

export default function MarqueeTicker() {
  const items = [
    "Royal Wedding Collection 2026",
    "Handcrafted Zardozi & Velvet Embroideries",
    "Bespoke Italian Suiting & Silk Tuxedos",
    "Complimentary Bespoke Tailoring & Fitting",
    "Exclusive Indian Menswear Couture",
    "Worldwide Express Delivery Available",
  ];

  return (
    <div className="tf-marquee bg_yellow-2">
      <div className="wrap-marquee">
        {items.concat(items).map((text, idx) => (
          <div key={idx} className="marquee-item">
            <div className="icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="15"
                height="20"
                viewBox="0 0 15 20"
                fill="currentColor"
              >
                <path d="M14.5833 8H8.61742L9.94318 0L0 12H5.96591L4.64015 20L14.5833 8" />
              </svg>
            </div>
            <p className="text">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
