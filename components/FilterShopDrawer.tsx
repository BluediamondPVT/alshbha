"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/cartStore";

export interface DynamicCategoryLink {
  id: string;
  name: string;
  slug: string;
  _count?: { products: number };
}

export interface SizeOption {
  size: string;
  count: number;
}

interface FilterShopDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentSlug: string;
  selectedAvailability: string;
  setSelectedAvailability: (val: string) => void;
  selectedEdition: string;
  setSelectedEdition: (val: string) => void;
  selectedSize: string;
  setSelectedSize: (val: string) => void;
  availableSizes?: SizeOption[];
  inStockCount?: number;
  outOfStockCount?: number;
  priceRange: [number, number];
  setPriceRange: (range: [number, number]) => void;
  minPrice: number;
  maxPrice: number;
  totalProductsCount: number;
  onResetAll: () => void;
}

const FALLBACK_CATEGORIES: DynamicCategoryLink[] = [
  { id: "1", slug: "sherwani", name: "Sherwani" },
  { id: "2", slug: "indo-western", name: "Indo Western" },
  { id: "3", slug: "tuxedo-sets", name: "Tuxedo Sets" },
  { id: "4", slug: "suits-blazers", name: "Suits & Blazers" },
  { id: "5", slug: "bandi-sets", name: "Bandi Sets" },
  { id: "6", slug: "sale", name: "Sale & Clearance" },
];

export default function FilterShopDrawer({
  isOpen,
  onClose,
  currentSlug,
  selectedAvailability,
  setSelectedAvailability,
  selectedEdition,
  setSelectedEdition,
  selectedSize,
  setSelectedSize,
  availableSizes = [],
  inStockCount = 0,
  outOfStockCount = 0,
  priceRange,
  setPriceRange,
  minPrice,
  maxPrice,
  totalProductsCount,
  onResetAll,
}: FilterShopDrawerProps) {
  // Accordion state
  const [openSections, setOpenSections] = useState({
    categories: true,
    availability: true,
    price: true,
    edition: true,
    size: true,
  });

  // Dynamic categories state from Neon DB
  const [categories, setCategories] = useState<DynamicCategoryLink[]>(FALLBACK_CATEGORIES);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      })
      .catch((err) => console.warn("Failed to load live categories in filter drawer:", err));
  }, []);

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // Close on Escape & lock body scroll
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

  // Preset budget buttons helper
  const handleBudgetPreset = (presetMax: number) => {
    setPriceRange([minPrice, Math.min(presetMax, maxPrice)]);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="offcanvas-backdrop fade show"
        onClick={onClose}
        style={{ zIndex: 1045 }}
      />

      {/* Filter Offcanvas Drawer */}
      <div
        className="offcanvas offcanvas-start canvas-filter show"
        id="filterShop"
        style={{ visibility: "visible", zIndex: 1050, width: "380px", maxWidth: "90vw" }}
        aria-modal="true"
        role="dialog"
      >
        <div className="canvas-wrapper">
          <header className="canvas-header d-flex align-items-center justify-content-between p-3 border-bottom">
            <div className="filter-icon d-flex align-items-center gap-2 fw-6 fs-16 text-dark">
              <span className="icon icon-filter" />
              <span>Atelier Filters</span>
            </div>
            <span
              className="icon-close icon-close-popup fs-18"
              onClick={onClose}
              aria-label="Close"
              role="button"
              tabIndex={0}
              style={{ cursor: "pointer" }}
            />
          </header>

          <div className="canvas-body p-3" style={{ maxHeight: "calc(100vh - 140px)", overflowY: "auto" }}>
            {/* 1. Dynamic Product Categories */}
            <div className="widget-facet wd-categories mb-4 pb-3 border-bottom">
              <div
                className="facet-title d-flex justify-content-between align-items-center cursor-pointer mb-2"
                onClick={() => toggleSection("categories")}
                style={{ cursor: "pointer", fontWeight: 600, fontSize: "14px" }}
              >
                <span>Product Categories</span>
                <span className={`icon ${openSections.categories ? "icon-arrow-up" : "icon-arrow-down"}`} />
              </div>

              {openSections.categories && (
                <div id="categories" className="collapse show">
                  <ul className="list-categoris current-scrollbar mb-0" style={{ listStyle: "none", paddingLeft: 0 }}>
                    {/* All Mens Wear */}
                    <li className="cate-item" style={{ margin: "6px 0" }}>
                      <Link
                        href="/collections/mens-wear"
                        onClick={onClose}
                        className="link d-flex align-items-center justify-content-between"
                        style={{
                          fontWeight: currentSlug === "mens-wear" ? 700 : 400,
                          color: currentSlug === "mens-wear" ? "#b58428" : "#444",
                          fontSize: "13px",
                          textDecoration: "none",
                        }}
                      >
                        <span>All Mens Wear</span>
                        {currentSlug === "mens-wear" && (
                          <span className="badge bg-dark text-white rounded-pill fs-11">Active</span>
                        )}
                      </Link>
                    </li>

                    {/* Dynamic Categories */}
                    {categories.map((cat) => {
                      const isCurrent = currentSlug === cat.slug;
                      return (
                        <li key={cat.slug} className={`cate-item ${isCurrent ? "current" : ""}`} style={{ margin: "6px 0" }}>
                          <Link
                            href={`/collections/${cat.slug}`}
                            onClick={onClose}
                            className="link d-flex align-items-center justify-content-between"
                            style={{
                              fontWeight: isCurrent ? 700 : 400,
                              color: isCurrent ? "#b58428" : "#555",
                              fontSize: "13px",
                              textDecoration: "none",
                            }}
                          >
                            <span>{cat.name}</span>
                            {typeof cat._count?.products === "number" && (
                              <span className="text-muted fs-11">({cat._count.products})</span>
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                onClose();
              }}
              id="facet-filter-form"
              className="facet-filter-form"
            >
              {/* 2. Availability Filter */}
              <div className="widget-facet mb-4 pb-3 border-bottom">
                <div
                  className="facet-title d-flex justify-content-between align-items-center cursor-pointer mb-2"
                  onClick={() => toggleSection("availability")}
                  style={{ cursor: "pointer", fontWeight: 600, fontSize: "14px" }}
                >
                  <span>Availability</span>
                  <span className={`icon ${openSections.availability ? "icon-arrow-up" : "icon-arrow-down"}`} />
                </div>
                {openSections.availability && (
                  <div id="availability" className="collapse show">
                    <ul className="tf-filter-group current-scrollbar mb-0" style={{ listStyle: "none", paddingLeft: 0 }}>
                      <li className="list-item d-flex gap-12 align-items-center mb-2">
                        <input
                          type="radio"
                          name="availability"
                          className="tf-check"
                          id="availAll"
                          checked={selectedAvailability === "all"}
                          onChange={() => setSelectedAvailability("all")}
                        />
                        <label htmlFor="availAll" className="label cursor-pointer fs-13 m-0" style={{ cursor: "pointer" }}>
                          <span>All Pieces</span>&nbsp;
                          <span className="text-muted">({inStockCount + outOfStockCount || totalProductsCount})</span>
                        </label>
                      </li>
                      <li className="list-item d-flex gap-12 align-items-center mb-2">
                        <input
                          type="radio"
                          name="availability"
                          className="tf-check"
                          id="inStock"
                          checked={selectedAvailability === "In stock"}
                          onChange={() => setSelectedAvailability("In stock")}
                        />
                        <label htmlFor="inStock" className="label cursor-pointer fs-13 m-0" style={{ cursor: "pointer" }}>
                          <span>In Stock (Ready Atelier)</span>&nbsp;
                          <span className="text-muted">({inStockCount})</span>
                        </label>
                      </li>
                      <li className="list-item d-flex gap-12 align-items-center">
                        <input
                          type="radio"
                          name="availability"
                          className="tf-check"
                          id="outStock"
                          checked={selectedAvailability === "Out of stock"}
                          onChange={() => setSelectedAvailability("Out of stock")}
                        />
                        <label htmlFor="outStock" className="label cursor-pointer fs-13 m-0" style={{ cursor: "pointer" }}>
                          <span>Made to Order Archive</span>&nbsp;
                          <span className="text-muted">({outOfStockCount})</span>
                        </label>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* 3. Price Filter & Quick Budget Presets */}
              <div className="widget-facet mb-4 pb-3 border-bottom">
                <div
                  className="facet-title d-flex justify-content-between align-items-center cursor-pointer mb-2"
                  onClick={() => toggleSection("price")}
                  style={{ cursor: "pointer", fontWeight: 600, fontSize: "14px" }}
                >
                  <span>Price &amp; Budget</span>
                  <span className={`icon ${openSections.price ? "icon-arrow-up" : "icon-arrow-down"}`} />
                </div>
                {openSections.price && (
                  <div id="price" className="collapse show">
                    {/* Quick Budget Chips */}
                    <div className="d-flex flex-wrap gap-2 mb-3 mt-1">
                      <button
                        type="button"
                        onClick={() => setPriceRange([minPrice, maxPrice])}
                        className={`btn btn-sm ${
                          priceRange[1] === maxPrice ? "btn-dark" : "btn-outline-secondary"
                        }`}
                        style={{ fontSize: "11px", borderRadius: "14px", padding: "3px 10px" }}
                      >
                        All
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBudgetPreset(25000)}
                        className={`btn btn-sm ${
                          priceRange[1] === 25000 ? "btn-dark" : "btn-outline-secondary"
                        }`}
                        style={{ fontSize: "11px", borderRadius: "14px", padding: "3px 10px" }}
                      >
                        Under ₹25k
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBudgetPreset(45000)}
                        className={`btn btn-sm ${
                          priceRange[1] === 45000 ? "btn-dark" : "btn-outline-secondary"
                        }`}
                        style={{ fontSize: "11px", borderRadius: "14px", padding: "3px 10px" }}
                      >
                        Under ₹45k
                      </button>
                    </div>

                    <div className="widget-price filter-price mb-2">
                      <div className="d-flex flex-column gap-2">
                        <div className="d-flex justify-content-between fs-13 text-muted">
                          <span>Min: {formatINR(minPrice)}</span>
                          <span className="fw-6 text-dark">Max: {formatINR(priceRange[1])}</span>
                        </div>
                        <input
                          type="range"
                          min={minPrice}
                          max={maxPrice}
                          step={500}
                          value={priceRange[1]}
                          onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                          className="form-range"
                          style={{ accentColor: "#b58428" }}
                        />
                      </div>
                      <div className="box-title-price mt-2 fs-12 text-muted">
                        Selected Range: <strong className="text-dark">{formatINR(priceRange[0])} - {formatINR(priceRange[1])}</strong>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Atelier Collection Edition */}
              <div className="widget-facet mb-4 pb-3 border-bottom">
                <div
                  className="facet-title d-flex justify-content-between align-items-center cursor-pointer mb-2"
                  onClick={() => toggleSection("edition")}
                  style={{ cursor: "pointer", fontWeight: 600, fontSize: "14px" }}
                >
                  <span>Atelier Line</span>
                  <span className={`icon ${openSections.edition ? "icon-arrow-up" : "icon-arrow-down"}`} />
                </div>
                {openSections.edition && (
                  <div id="edition" className="collapse show">
                    <ul className="tf-filter-group current-scrollbar mb-0" style={{ listStyle: "none", paddingLeft: 0 }}>
                      <li className="list-item d-flex gap-12 align-items-center mb-2">
                        <input
                          type="radio"
                          name="edition"
                          className="tf-check"
                          id="editionAll"
                          checked={selectedEdition === "all"}
                          onChange={() => setSelectedEdition("all")}
                        />
                        <label htmlFor="editionAll" className="label cursor-pointer fs-13 m-0" style={{ cursor: "pointer" }}>
                          <span>All Creations</span>
                        </label>
                      </li>
                      <li className="list-item d-flex gap-12 align-items-center mb-2">
                        <input
                          type="radio"
                          name="edition"
                          className="tf-check"
                          id="editionBestseller"
                          checked={selectedEdition === "bestseller"}
                          onChange={() => setSelectedEdition("bestseller")}
                        />
                        <label htmlFor="editionBestseller" className="label cursor-pointer fs-13 m-0" style={{ cursor: "pointer" }}>
                          <span>Signature Best Sellers &bull; Runway</span>
                        </label>
                      </li>
                      <li className="list-item d-flex gap-12 align-items-center">
                        <input
                          type="radio"
                          name="edition"
                          className="tf-check"
                          id="editionClassic"
                          checked={selectedEdition === "classic"}
                          onChange={() => setSelectedEdition("classic")}
                        />
                        <label htmlFor="editionClassic" className="label cursor-pointer fs-13 m-0" style={{ cursor: "pointer" }}>
                          <span>Classic Royal Atelier</span>
                        </label>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* 5. Dynamic Sizing */}
              <div className="widget-facet mb-4">
                <div
                  className="facet-title d-flex justify-content-between align-items-center cursor-pointer mb-2"
                  onClick={() => toggleSection("size")}
                  style={{ cursor: "pointer", fontWeight: 600, fontSize: "14px" }}
                >
                  <span>Size &amp; Fit</span>
                  <span className={`icon ${openSections.size ? "icon-arrow-up" : "icon-arrow-down"}`} />
                </div>
                {openSections.size && (
                  <div id="size" className="collapse show">
                    <ul className="tf-filter-group current-scrollbar mb-0 d-flex flex-wrap gap-2" style={{ listStyle: "none", paddingLeft: 0 }}>
                      <li className="list-item">
                        <button
                          type="button"
                          onClick={() => setSelectedSize("all")}
                          className={`btn btn-sm ${
                            selectedSize === "all" ? "btn-dark" : "btn-outline-dark"
                          }`}
                          style={{
                            minWidth: "48px",
                            height: "36px",
                            fontSize: "12px",
                            borderRadius: "4px",
                            fontWeight: 600,
                          }}
                        >
                          All
                        </button>
                      </li>

                      {availableSizes.length > 0 ? (
                        availableSizes.map(({ size, count }) => (
                          <li key={size} className="list-item">
                            <button
                              type="button"
                              onClick={() => setSelectedSize(size)}
                              className={`btn btn-sm ${
                                selectedSize === size ? "btn-dark" : "btn-outline-dark"
                              }`}
                              style={{
                                minWidth: "48px",
                                height: "36px",
                                fontSize: "12px",
                                borderRadius: "4px",
                                fontWeight: 600,
                              }}
                              title={`${count} piece(s) available`}
                            >
                              <span>{size}</span>
                            </button>
                          </li>
                        ))
                      ) : (
                        ["38", "40", "42", "44", "S", "M", "L", "XL"].map((sz) => (
                          <li key={sz} className="list-item">
                            <button
                              type="button"
                              onClick={() => setSelectedSize(sz)}
                              className={`btn btn-sm ${
                                selectedSize === sz ? "btn-dark" : "btn-outline-dark"
                              }`}
                              style={{
                                minWidth: "48px",
                                height: "36px",
                                fontSize: "12px",
                                borderRadius: "4px",
                                fontWeight: 600,
                              }}
                            >
                              {sz}
                            </button>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Action buttons at bottom */}
          <footer className="canvas-footer p-3 border-top bg-white d-flex gap-2">
            <button
              type="button"
              onClick={onResetAll}
              className="tf-btn btn-outline flex-grow-1 radius-3 justify-content-center"
              style={{ height: "44px", fontSize: "13px" }}
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              className="tf-btn btn-fill flex-grow-1 radius-3 justify-content-center"
              style={{
                height: "44px",
                fontSize: "13px",
                backgroundColor: "#171513",
                borderColor: "#171513",
              }}
            >
              Apply ({totalProductsCount})
            </button>
          </footer>
        </div>
      </div>
    </>
  );
}
