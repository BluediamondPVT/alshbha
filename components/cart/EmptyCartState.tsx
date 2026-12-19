import React from "react";
import Link from "next/link";

export default function EmptyCartState() {
  return (
    <div className="tf-page-cart text-center mt_140 mb_200">
      <h5 className="mb_24">Your royal bag is empty</h5>
      <p className="mb_24">Explore our bespoke sherwanis, tuxedos, and wedding ensembles to add pieces.</p>
      <Link
        href="/collections/sherwani"
        className="tf-btn btn-sm radius-3 btn-fill btn-icon animate-hover-btn"
        style={{ backgroundColor: "#171513", borderColor: "#171513" }}
      >
        <span>Explore Royal Collections</span>
        <i className="icon icon-arrow1-top-left" />
      </Link>
    </div>
  );
}
