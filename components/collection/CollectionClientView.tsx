"use client";

import React, { useState, useMemo } from "react";
import { Product, CategoryMeta } from "@/lib/catalog";
import QuickAddModal, { QuickAddProduct } from "@/components/QuickAddModal";
import FilterShopDrawer from "@/components/FilterShopDrawer";

// Modular Section Components
import CollectionHero from "@/components/collection/CollectionHero";
import CollectionControls, { LayoutType } from "@/components/collection/CollectionControls";
import CollectionActiveFilters from "@/components/collection/CollectionActiveFilters";
import ProductGrid from "@/components/collection/ProductGrid";

interface CollectionClientViewProps {
  slug: string;
  categoryMeta: CategoryMeta;
  rawProducts: Product[];
}

export default function CollectionClientView({
  slug,
  categoryMeta,
  rawProducts,
}: CollectionClientViewProps) {
  // Layout switcher state: default 4-columns
  const [layout, setLayout] = useState<LayoutType>("tf-col-4");

  // Filter drawer & modal state
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<QuickAddProduct | null>(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  // Active filters
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [selectedAvailability, setSelectedAvailability] = useState<string>("all");
  const [selectedEdition, setSelectedEdition] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("featured");

  // Dynamically extract unique sizes & counts from collection products
  const availableSizes = useMemo(() => {
    const sizeMap = new Map<string, number>();
    rawProducts.forEach((p) => {
      if (Array.isArray(p.sizes)) {
        p.sizes.forEach((sz) => {
          const s = sz.trim();
          if (s) {
            sizeMap.set(s, (sizeMap.get(s) || 0) + 1);
          }
        });
      }
    });

    const customOrder = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "36", "38", "40", "42", "44", "46", "48"];
    return Array.from(sizeMap.entries())
      .map(([size, count]) => ({ size, count }))
      .sort((a, b) => {
        const idxA = customOrder.indexOf(a.size.toUpperCase());
        const idxB = customOrder.indexOf(b.size.toUpperCase());
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return a.size.localeCompare(b.size, undefined, { numeric: true });
      });
  }, [rawProducts]);

  // Real availability counts
  const inStockCount = useMemo(() => {
    return rawProducts.filter((p) => p.inStock !== false).length;
  }, [rawProducts]);

  const outOfStockCount = useMemo(() => {
    return rawProducts.filter((p) => p.inStock === false).length;
  }, [rawProducts]);

  // Min / Max price calculation
  const minPrice = useMemo(() => {
    if (!rawProducts.length) return 5000;
    return Math.min(...rawProducts.map((p) => p.price));
  }, [rawProducts]);

  const maxPrice = useMemo(() => {
    if (!rawProducts.length) return 60000;
    return Math.max(...rawProducts.map((p) => p.price));
  }, [rawProducts]);

  const [priceRange, setPriceRange] = useState<[number, number]>([minPrice, maxPrice]);

  // Sync price range if products change
  React.useEffect(() => {
    queueMicrotask(() => {
      setPriceRange([minPrice, maxPrice]);
    });
  }, [minPrice, maxPrice]);

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    let list = [...rawProducts];

    // Filter by Size
    if (selectedSize !== "all") {
      list = list.filter((p) => Array.isArray(p.sizes) && p.sizes.includes(selectedSize));
    }

    // Filter by Availability
    if (selectedAvailability === "In stock") {
      list = list.filter((p) => p.inStock !== false);
    } else if (selectedAvailability === "Out of stock") {
      list = list.filter((p) => p.inStock === false);
    }

    // Filter by Atelier Edition
    if (selectedEdition === "bestseller") {
      list = list.filter((p) => Boolean(p.badge || p.isFeatured));
    } else if (selectedEdition === "classic") {
      list = list.filter((p) => !p.badge && !p.isFeatured);
    }

    // Filter by Price Range
    list = list.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1]);

    // Sorting
    switch (sortBy) {
      case "price-low-high":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-high-low":
        list.sort((a, b) => b.price - a.price);
        break;
      case "a-z":
      case "title-ascending":
        list.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "z-a":
      case "title-descending":
        list.sort((a, b) => b.title.localeCompare(a.title));
        break;
      default:
        // Featured
        break;
    }

    return list;
  }, [rawProducts, selectedSize, selectedAvailability, selectedEdition, priceRange, sortBy]);

  const hasActiveFilters =
    selectedAvailability !== "all" ||
    selectedEdition !== "all" ||
    selectedSize !== "all" ||
    priceRange[0] !== minPrice ||
    priceRange[1] !== maxPrice;

  const handleResetAll = () => {
    setSelectedSize("all");
    setSelectedAvailability("all");
    setSelectedEdition("all");
    setPriceRange([minPrice, maxPrice]);
    setSortBy("featured");
  };

  const handleQuickAdd = (product: Product) => {
    setSelectedProduct({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.images[0] || "/images/shop/products/sherwani-royal.jpg",
      images: product.images,
      sizes: product.sizes,
      url: `/products/${product.slug}`,
      color: product.colors[0] || "Royal Classic",
      badge: product.badge,
      description: product.shortDesc,
    });
    setIsQuickAddOpen(true);
  };

  return (
    <div className="alsh-collection-page">
      {/* 1. Page Banner / Header */}
      <CollectionHero
        title={categoryMeta.title}
        subtitle={categoryMeta.subtitle}
      />

      {/* 2. Main Collection View Section */}
      <section className="flat-spacing-1">
        <div className="container-full">
          <div className="form-sticky-atc">
            {/* Top Toolbar: Filter Drawer Button, Active Product Counter, Layout Switcher, Sort Dropdown */}
            <CollectionControls
              onOpenFilter={() => setIsFilterOpen(true)}
              layout={layout}
              onSelectLayout={setLayout}
              sortBy={sortBy}
              onSelectSort={setSortBy}
              isSortOpen={isSortOpen}
              setIsSortOpen={setIsSortOpen}
            />

            {/* Active Filters Bar */}
            <CollectionActiveFilters
              filteredCount={filteredProducts.length}
              hasActiveFilters={hasActiveFilters}
              selectedSize={selectedSize}
              onClearSize={() => setSelectedSize("all")}
              selectedAvailability={selectedAvailability}
              onClearAvailability={() => setSelectedAvailability("all")}
              selectedEdition={selectedEdition}
              onClearEdition={() => setSelectedEdition("all")}
              priceRange={priceRange}
              maxPrice={maxPrice}
              onClearPrice={() => setPriceRange([minPrice, maxPrice])}
              onResetAll={handleResetAll}
            />

            {/* Products Grid */}
            <ProductGrid
              products={filteredProducts}
              layout={layout}
              onQuickAdd={handleQuickAdd}
              onResetAll={handleResetAll}
            />
          </div>
        </div>
      </section>

      {/* 3. Filter Shop Drawer */}
      <FilterShopDrawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        currentSlug={slug}
        selectedAvailability={selectedAvailability}
        setSelectedAvailability={setSelectedAvailability}
        selectedEdition={selectedEdition}
        setSelectedEdition={setSelectedEdition}
        selectedSize={selectedSize}
        setSelectedSize={setSelectedSize}
        availableSizes={availableSizes}
        inStockCount={inStockCount}
        outOfStockCount={outOfStockCount}
        priceRange={priceRange}
        setPriceRange={setPriceRange}
        minPrice={minPrice}
        maxPrice={maxPrice}
        totalProductsCount={filteredProducts.length}
        onResetAll={handleResetAll}
      />

      {/* 4. Quick Add Modal */}
      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        product={selectedProduct}
      />
    </div>
  );
}
