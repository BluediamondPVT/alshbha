import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found | Alsh Designer Menswear",
};

export default function NotFound() {
  return (
    <section className="page-404-wrap py-5 my-5">
      <div className="container">
        <div className="row">
          <div className="col-12 text-center">
            <div className="image mb-4">
              <Image src="/images/item/404.svg" alt="404 Page Not Found" width={320} height={240} style={{ maxWidth: "320px", height: "auto" }} />
            </div>
            <div className="title fs-24 fw-6 mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
              Oops...That link is broken.
            </div>
            <p className="text-muted mb-4" style={{ maxWidth: "480px", margin: "0 auto" }}>
              Sorry for the inconvenience. Go to our boutique homepage to explore our royal bridal and groom couture.
            </p>
            <div className="d-flex justify-content-center gap-3">
              <Link
                href="/"
                className="tf-btn btn-fill radius-3"
                style={{ backgroundColor: "#171513", borderColor: "#171513" }}
              >
                Back to Homepage
              </Link>
              <Link
                href="/collections/sherwani"
                className="tf-btn btn-outline-dark radius-3"
              >
                Explore Sherwanis
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
