import React from "react";
import Link from "next/link";

export default function EmptyCartNotice() {
  return (
    <div className="tf-page-cart text-center mt_140 mb_200">
      <h5 className="mb_24">Your royal bag is empty</h5>
      <p className="mb_24">Please add items to your cart before proceeding to checkout.</p>
      <Link
        href="/collections/sherwani"
        className="tf-btn btn-sm radius-3 btn-fill btn-icon animate-hover-btn"
        style={{ backgroundColor: "#171513", borderColor: "#171513" }}
      >
        <span>Browse Sherwanis &amp; Tuxedos</span>
        <i className="icon icon-arrow1-top-left" />
      </Link>
    </div>
  );
}
