"use client";

import React from "react";

export type LayoutType = "list" | "tf-col-2" | "tf-col-3" | "tf-col-4" | "tf-col-5" | "tf-col-6";

export interface SortOption {
  value: string;
  label: string;
}

export const SORT_OPTIONS: SortOption[] = [
  { value: "featured", label: "Featured" },
  { value: "best-selling", label: "Best selling" },
  { value: "a-z", label: "Alphabetically, A-Z" },
  { value: "z-a", label: "Alphabetically, Z-A" },
  { value: "price-low-high", label: "Price, low to high" },
  { value: "price-high-low", label: "Price, high to low" },
  { value: "date-old-new", label: "Date, old to new" },
  { value: "date-new-old", label: "Date, new to old" },
];

interface CollectionControlsProps {
  onOpenFilter: () => void;
  layout: LayoutType;
  onSelectLayout: (layout: LayoutType) => void;
  sortBy: string;
  onSelectSort: (val: string) => void;
  isSortOpen: boolean;
  setIsSortOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function CollectionControls({
  onOpenFilter,
  layout,
  onSelectLayout,
  sortBy,
  onSelectSort,
  isSortOpen,
  setIsSortOpen,
}: CollectionControlsProps) {
  const activeSortLabel = SORT_OPTIONS.find((s) => s.value === sortBy)?.label || "Featured";

  return (
    <div className="tf-shop-control grid-3 align-items-center">
      {/* Filter button */}
      <div className="tf-control-filter">
        <a
          href="#filterShop"
          onClick={(e) => {
            e.preventDefault();
            onOpenFilter();
          }}
          className="tf-btn-filter"
        >
          <span className="icon icon-filter" />
          <span className="text">Filter</span>
        </a>
      </div>

      {/* Layout switch buttons */}
      <ul className="tf-control-layout d-flex justify-content-center">
        <li
          className={`tf-view-layout-switch sw-layout-list list-layout ${
            layout === "list" ? "active" : ""
          }`}
          onClick={() => onSelectLayout("list")}
          title="List View"
        >
          <div className="item">
            <span className="icon icon-list" />
          </div>
        </li>
        <li
          className={`tf-view-layout-switch sw-layout-2 ${
            layout === "tf-col-2" ? "active" : ""
          }`}
          onClick={() => onSelectLayout("tf-col-2")}
          title="2 Columns"
        >
          <div className="item">
            <span className="icon icon-grid-2" />
          </div>
        </li>
        <li
          className={`tf-view-layout-switch sw-layout-3 ${
            layout === "tf-col-3" ? "active" : ""
          }`}
          onClick={() => onSelectLayout("tf-col-3")}
          title="3 Columns"
        >
          <div className="item">
            <span className="icon icon-grid-3" />
          </div>
        </li>
        <li
          className={`tf-view-layout-switch sw-layout-4 ${
            layout === "tf-col-4" ? "active" : ""
          }`}
          onClick={() => onSelectLayout("tf-col-4")}
          title="4 Columns"
        >
          <div className="item">
            <span className="icon icon-grid-4" />
          </div>
        </li>
        <li
          className={`tf-view-layout-switch sw-layout-5 ${
            layout === "tf-col-5" ? "active" : ""
          }`}
          onClick={() => onSelectLayout("tf-col-5")}
          title="5 Columns"
        >
          <div className="item">
            <span className="icon icon-grid-5" />
          </div>
        </li>
        <li
          className={`tf-view-layout-switch sw-layout-6 ${
            layout === "tf-col-6" ? "active" : ""
          }`}
          onClick={() => onSelectLayout("tf-col-6")}
          title="6 Columns"
        >
          <div className="item">
            <span className="icon icon-grid-6" />
          </div>
        </li>
      </ul>

      {/* Sort Dropdown */}
      <div className="tf-control-sorting d-flex justify-content-end">
        <div
          className={`tf-dropdown-sort position-relative ${isSortOpen ? "active" : ""}`}
          onClick={() => setIsSortOpen((prev) => !prev)}
        >
          <div className="btn-select">
            <span className="text-sort-value">{activeSortLabel}</span>
            <span className="icon icon-arrow-down" />
          </div>
          <div
            className={`dropdown-menu ${isSortOpen ? "show" : ""}`}
            style={{ right: 0, left: "auto" }}
          >
            {SORT_OPTIONS.map((opt) => (
              <div
                key={opt.value}
                className={`select-item ${sortBy === opt.value ? "active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSort(opt.value);
                  setIsSortOpen(false);
                }}
              >
                <span className="text-value-item">{opt.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
