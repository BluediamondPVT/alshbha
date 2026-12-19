import React from "react";
import Link from "next/link";

interface ProductBreadcrumbProps {
  category: string;
  categoryName: string;
  title: string;
}

export default function ProductBreadcrumb({
  category,
  categoryName,
  title,
}: ProductBreadcrumbProps) {
  return (
    <div className="tf-breadcrumb">
      <div className="container">
        <div className="tf-breadcrumb-wrap d-flex justify-content-between flex-wrap align-items-center">
          <div className="tf-breadcrumb-list">
            <Link href="/" className="text">
              Home
            </Link>
            <i className="icon icon-arrow-right" />
            <Link href="/collections/mens-wear" className="text">
              Mens Wear
            </Link>
            <i className="icon icon-arrow-right" />
            <Link href={`/collections/${category}`} className="text">
              {categoryName}
            </Link>
            <i className="icon icon-arrow-right" />
            <span className="text">{title}</span>
          </div>
          <div className="tf-breadcrumb-prev-next">
            <Link href="#" className="tf-breadcrumb-prev hover-tooltip center" aria-label="Previous">
              <i className="icon icon-arrow-left" />
            </Link>
            <Link href={`/collections/${category}`} className="tf-breadcrumb-back hover-tooltip center" aria-label="Back">
              <i className="icon icon-shop" />
            </Link>
            <Link href="#" className="tf-breadcrumb-next hover-tooltip center" aria-label="Next">
              <i className="icon icon-arrow-right" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
