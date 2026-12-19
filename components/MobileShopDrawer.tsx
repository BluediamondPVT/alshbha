"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

interface MobileShopDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileShopDrawer({ isOpen, onClose }: MobileShopDrawerProps) {
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  // Close on Escape key and prevent background scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleCategory = (cat: string) => {
    setOpenCategory((prev) => (prev === cat ? null : cat));
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="offcanvas-backdrop fade show"
        onClick={onClose}
        style={{ zIndex: 1045 }}
      />

      {/* Toolbar Shop Mobile Offcanvas */}
      <div
        className="offcanvas offcanvas-start canvas-mb toolbar-shop-mobile show"
        id="toolbarShopmb"
        style={{ visibility: "visible", zIndex: 1050 }}
        aria-modal="true"
        role="dialog"
      >
        <span
          className="icon-close icon-close-popup"
          onClick={onClose}
          aria-label="Close"
          role="button"
          tabIndex={0}
          style={{ cursor: "pointer" }}
        />

        <div className="mb-canvas-content">
          <div className="mb-body">
            <ul className="nav-ul-mb" id="wrapper-menu-navigation">
              {/* 1. Sherwani */}
              <li className="nav-mb-item">
                <div
                  className={`tf-category-link has-children mb-menu-link ${
                    openCategory === "sherwani" ? "" : "collapsed"
                  }`}
                  onClick={() => toggleCategory("sherwani")}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className="image">
                    <Image
                      src="/images/shop/products/sherwani-royal.jpg"
                      alt="Sherwani Collection"
                      width={44}
                      height={44}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <span>Sherwani</span>
                  <span className="btn-open-sub" />
                </div>
                <div
                  id="cate-menu-sherwani"
                  className={`collapse list-cate ${openCategory === "sherwani" ? "show" : ""}`}
                  style={{ display: openCategory === "sherwani" ? "block" : "none" }}
                >
                  <ul className="sub-nav-menu">
                    <li>
                      <Link
                        href="/collections/sherwani"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Royal Wedding Sherwanis</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/sherwani"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Embroidered Silk Sherwanis</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/sherwani"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Groom Heritage Sherwanis</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* 2. Indo-Western */}
              <li className="nav-mb-item">
                <div
                  className={`tf-category-link has-children mb-menu-link ${
                    openCategory === "indo" ? "" : "collapsed"
                  }`}
                  onClick={() => toggleCategory("indo")}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className="image">
                    <Image
                      src="/images/shop/products/indowestern-jacket.jpg"
                      alt="Indo-Western"
                      width={44}
                      height={44}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <span>Indo-Western</span>
                  <span className="btn-open-sub" />
                </div>
                <div
                  id="cate-menu-indo"
                  className={`collapse list-cate ${openCategory === "indo" ? "show" : ""}`}
                  style={{ display: openCategory === "indo" ? "block" : "none" }}
                >
                  <ul className="sub-nav-menu">
                    <li>
                      <Link
                        href="/collections/indo-western"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Asymmetric Indo-Western</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/indo-western"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Royal Angrakha Sets</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/indo-western"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Fusion Jacket Kurtas</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* 3. Bandi Sets */}
              <li className="nav-mb-item">
                <div
                  className={`tf-category-link has-children mb-menu-link ${
                    openCategory === "bandi" ? "" : "collapsed"
                  }`}
                  onClick={() => toggleCategory("bandi")}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className="image">
                    <Image
                      src="/images/collections/men_cls1.jpg"
                      alt="Bandi Sets"
                      width={44}
                      height={44}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <span>Bandi Sets</span>
                  <span className="btn-open-sub" />
                </div>
                <div
                  id="cate-menu-bandi"
                  className={`collapse list-cate ${openCategory === "bandi" ? "show" : ""}`}
                  style={{ display: openCategory === "bandi" ? "block" : "none" }}
                >
                  <ul className="sub-nav-menu">
                    <li>
                      <Link
                        href="/collections/bandi-sets"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Silk Bandi Jackets</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/bandi-sets"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Kurta Pajama Sets</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/bandi-sets"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Festive Nehru Jackets</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* 4. Tuxedo Sets */}
              <li className="nav-mb-item">
                <div
                  className={`tf-category-link has-children mb-menu-link ${
                    openCategory === "tuxedo" ? "" : "collapsed"
                  }`}
                  onClick={() => toggleCategory("tuxedo")}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className="image">
                    <Image
                      src="/images/products/suit-stacked/suit-front.jpg"
                      alt="Bespoke Tuxedos"
                      width={44}
                      height={44}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <span>Tuxedo Sets</span>
                  <span className="btn-open-sub" />
                </div>
                <div
                  id="cate-menu-tuxedo"
                  className={`collapse list-cate ${openCategory === "tuxedo" ? "show" : ""}`}
                  style={{ display: openCategory === "tuxedo" ? "block" : "none" }}
                >
                  <ul className="sub-nav-menu">
                    <li>
                      <Link
                        href="/collections/tuxedo-sets"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Handcrafted Tuxedo Coats</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/tuxedo-sets"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Zardozi Dinner Jackets</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/tuxedo-sets"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Royal Velvet Tuxedos</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* 5. Suits & Blazers */}
              <li className="nav-mb-item">
                <div
                  className={`tf-category-link has-children mb-menu-link ${
                    openCategory === "suits" ? "" : "collapsed"
                  }`}
                  onClick={() => toggleCategory("suits")}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: "pointer" }}
                >
                  <div className="image">
                    <Image
                      src="/images/collections/men_cls2.jpg"
                      alt="Suits & Blazers"
                      width={44}
                      height={44}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <span>Suits & Blazers</span>
                  <span className="btn-open-sub" />
                </div>
                <div
                  id="cate-menu-suits"
                  className={`collapse list-cate ${openCategory === "suits" ? "show" : ""}`}
                  style={{ display: openCategory === "suits" ? "block" : "none" }}
                >
                  <ul className="sub-nav-menu">
                    <li>
                      <Link
                        href="/collections/suits-blazers"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Italian Fabric Blazers</span>
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections/suits-blazers"
                        className="tf-category-link sub-nav-link"
                        onClick={onClose}
                      >
                        <span>Two-Piece & Three-Piece Suits</span>
                      </Link>
                    </li>
                  </ul>
                </div>
              </li>

              {/* 6. All Mens Wear */}
              <li className="nav-mb-item">
                <Link
                  href="/collections/mens-wear"
                  className="tf-category-link mb-menu-link"
                  onClick={onClose}
                >
                  <div className="image">
                    <Image
                      src="/images/collections/collection-sherwani-banner.jpg"
                      alt="All Mens Wear"
                      width={44}
                      height={44}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <span>All Mens Wear</span>
                </Link>
              </li>

              {/* 7. Mega Sale Under ₹4,000 🔥 */}
              <li className="nav-mb-item">
                <Link
                  href="/collections/sale"
                  className="tf-category-link mb-menu-link"
                  onClick={onClose}
                >
                  <div className="image">
                    <Image
                      src="/images/shop/products/sherwani-stole.jpg"
                      alt="Royal Clearance Sale"
                      width={44}
                      height={44}
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                  <span>Mega Sale Under ₹4,000 🔥</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="mb-bottom">
            <Link
              href="/collections/mens-wear"
              className="tf-btn fw-5 btn-line"
              onClick={onClose}
            >
              Explore All Royal Collections
              <i className="icon icon-arrow1-top-left" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
