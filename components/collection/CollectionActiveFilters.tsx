"use client";

import React from "react";
import { formatINR } from "@/lib/cartStore";

interface CollectionActiveFiltersProps {
  filteredCount: number;
  hasActiveFilters: boolean;
  selectedSize: string;
  onClearSize: () => void;
  selectedAvailability: string;
  onClearAvailability: () => void;
  selectedEdition?: string;
  onClearEdition?: () => void;
  selectedBrand?: string;
  onClearBrand?: () => void;
  priceRange: [number, number];
  maxPrice: number;
  onClearPrice: () => void;
  onResetAll: () => void;
}

export default function CollectionActiveFilters({
  filteredCount,
  hasActiveFilters,
  selectedSize,
  onClearSize,
  selectedAvailability,
  onClearAvailability,
  selectedEdition = "all",
  onClearEdition,
  selectedBrand = "all",
  onClearBrand,
  priceRange,
  maxPrice,
  onClearPrice,
  onResetAll,
}: CollectionActiveFiltersProps) {
  return (
    <div className="meta-filter-shop d-flex align-items-center justify-content-between flex-wrap gap-10 mb_20">
      <div id="product-count-grid" className="count-text fs-14 text-muted">
        Showing <strong className="text-dark">{filteredCount}</strong> items
      </div>

      {hasActiveFilters && (
        <div className="d-flex align-items-center gap-10 flex-wrap">
          <div id="applied-filters" className="d-flex align-items-center gap-2 flex-wrap">
            {selectedSize !== "all" && (
              <span className="badge bg-light text-dark border px-2 py-1 fs-12 d-inline-flex align-items-center gap-1">
                Size: {selectedSize}
                <i
                  className="icon icon-close cursor-pointer"
                  onClick={onClearSize}
                  style={{ cursor: "pointer", fontSize: "10px" }}
                />
              </span>
            )}
            {selectedAvailability !== "all" && (
              <span className="badge bg-light text-dark border px-2 py-1 fs-12 d-inline-flex align-items-center gap-1">
                {selectedAvailability === "In stock" ? "In Stock" : "Made to Order Archive"}
                <i
                  className="icon icon-close cursor-pointer"
                  onClick={onClearAvailability}
                  style={{ cursor: "pointer", fontSize: "10px" }}
                />
              </span>
            )}
            {selectedEdition && selectedEdition !== "all" && (
              <span className="badge bg-light text-dark border px-2 py-1 fs-12 d-inline-flex align-items-center gap-1">
                Edition: {selectedEdition === "bestseller" ? "Signature Best Sellers" : "Classic Atelier"}
                {onClearEdition && (
                  <i
                    className="icon icon-close cursor-pointer"
                    onClick={onClearEdition}
                    style={{ cursor: "pointer", fontSize: "10px" }}
                  />
                )}
              </span>
            )}
            {selectedBrand && selectedBrand !== "all" && (
              <span className="badge bg-light text-dark border px-2 py-1 fs-12 d-inline-flex align-items-center gap-1">
                Brand: {selectedBrand}
                {onClearBrand && (
                  <i
                    className="icon icon-close cursor-pointer"
                    onClick={onClearBrand}
                    style={{ cursor: "pointer", fontSize: "10px" }}
                  />
                )}
              </span>
            )}
            {priceRange[1] < maxPrice && (
              <span className="badge bg-light text-dark border px-2 py-1 fs-12 d-inline-flex align-items-center gap-1">
                Under {formatINR(priceRange[1])}
                <i
                  className="icon icon-close cursor-pointer"
                  onClick={onClearPrice}
                  style={{ cursor: "pointer", fontSize: "10px" }}
                />
              </span>
            )}
          </div>
          <button
            id="remove-all"
            className="remove-all-filters btn btn-link text-danger p-0 fs-13 text-decoration-none d-inline-flex align-items-center gap-1"
            onClick={onResetAll}
          >
            Remove All <i className="icon icon-close" style={{ fontSize: "11px" }} />
          </button>
        </div>
      )}
    </div>
  );
}
