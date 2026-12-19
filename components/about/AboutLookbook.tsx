import React from "react";
import Image from "next/image";

const LOOKBOOK_ITEMS = [
  { src: "/images/products/suit-stacked/suit-front.jpg", alt: "Royal Tuxedo Suit" },
  { src: "https://ecommercephotographyindia.com/assets/img/gallery/main/model/3.jpg", alt: "Royal Gold Sherwani" },
  { src: "/sherwani/Floral Nehru Jacket with Dress-Inspired Stitch.jpg", alt: "Floral Nehru Jacket" },
  { src: "/sherwani/download (5).jpg", alt: "Heirloom Zardozi Sherwani" },
];

export default function AboutLookbook() {
  return (
    <section className="flat-spacing-1">
      <div className="container">
        <div className="flat-title">
          <span className="title">The Royal Lookbook</span>
          <p className="sub-title">
            Witness iconic silhouettes, bespoke groom couture, and celebratory menswear moments.
          </p>
        </div>
        <div className="row g-3">
          {LOOKBOOK_ITEMS.map((img, idx) => (
            <div key={idx} className="col-lg-3 col-6">
              <div
                className="gallery-item hover-img"
                style={{
                  borderRadius: "10px",
                  overflow: "hidden",
                  boxShadow: "0 6px 20px rgba(0,0,0,0.06)",
                }}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  width={400}
                  height={360}
                  sizes="(max-width: 991px) 50vw, 25vw"
                  style={{
                    height: "360px",
                    width: "100%",
                    objectFit: "cover",
                    objectPosition: "top center",
                    display: "block",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
