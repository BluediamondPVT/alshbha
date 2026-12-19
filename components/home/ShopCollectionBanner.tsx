import React from "react";
import Link from "next/link";
import Image from "next/image";

export default function ShopCollectionBanner() {
  return (
    <section className="flat-spacing-4 pt_0">
      <div className="container">
        <div className="tf-grid-layout md-col-2 tf-img-with-text">
          <div className="tf-image-wrap radius-10" style={{ borderRadius: "10px", overflow: "hidden" }}>
            <Image
              src="/images/collections/collection-wedding-banner.jpg"
              alt="Royal Wedding & Groom Collection"
              width={800}
              height={900}
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ width: "100%", height: "auto", objectFit: "cover", display: "block" }}
            />
          </div>
          <div className="tf-content-wrap">
            <span className="sub-heading text-uppercase fw-7">
              WEDDING SPECIAL - UP TO 30% OFF
            </span>
            <div className="heading">
              Regal Elegance <br /> For The Groom
            </div>
            <p className="description">
              Discover our handcrafted collection of royal sherwanis, bespoke tuxedos,
              and designer Indo-Western outfits tailored for your grand celebrations.
            </p>
            <Link
              href="/collections/sale"
              className="tf-btn style-2 btn-fill radius-3 animate-hover-btn"
            >
              Shop collection
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
