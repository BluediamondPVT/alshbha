"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatINR } from "@/lib/cartStore";
import {
  Shirt,
  Search,
  Filter,
  Plus,
  ExternalLink,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowUpDown,
  Tag,
  Layers,
  X,
  Loader2,
  RefreshCw,
  Eye,
  Check,
} from "lucide-react";

import ProductFormModal from "./ProductFormModal";

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
}

export interface AdminProduct {
  id: string;
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  price: number;
  originalPrice?: number | null;
  images: string[];
  sizes: string[];
  colors: string[];
  badge?: string | null;
  shortDesc: string;
  description: string;
  packageIncludes?: string[];
  craftsmanship?: string[];
  materials?: string[];
  rating?: number;
  reviewsCount?: number;
  isFeatured: boolean;
  inStock: boolean;
  createdAt: string | Date;
  updatedAt?: string | Date;
  category?: {
    name: string;
    slug: string;
  };
}

interface AdminProductsManagerProps {
  initialProducts: AdminProduct[];
  categories: ProductCategory[];
  onOpenAddModal?: () => void;
  onOpenEditModal?: (product: AdminProduct) => void;
}

export default function AdminProductsManager({
  initialProducts,
  categories,
  onOpenAddModal,
  onOpenEditModal,
}: AdminProductsManagerProps) {
  const [products, setProducts] = useState<AdminProduct[]>(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");
  const [sortOption, setSortOption] = useState<"newest" | "price-asc" | "price-desc" | "title">("newest");

  // Modal State for Add & Edit
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<AdminProduct | null>(null);

  // Loading states for quick inline actions
  const [togglingStockId, setTogglingStockId] = useState<string | null>(null);
  const [togglingFeaturedId, setTogglingFeaturedId] = useState<string | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<AdminProduct | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 1. Metric Calculations
  const stats = useMemo(() => {
    const total = products.length;
    const inStock = products.filter((p) => p.inStock).length;
    const outOfStock = products.filter((p) => !p.inStock).length;
    const featured = products.filter((p) => p.isFeatured).length;
    const totalValue = products.reduce((acc, p) => acc + (p.price || 0), 0);
    return { total, inStock, outOfStock, featured, totalValue };
  }, [products]);

  // 2. Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = p.title.toLowerCase().includes(q);
          const matchSlug = p.slug.toLowerCase().includes(q);
          const matchCategory = (p.categoryName || p.categorySlug).toLowerCase().includes(q);
          const matchDesc = p.shortDesc?.toLowerCase().includes(q);
          if (!matchTitle && !matchSlug && !matchCategory && !matchDesc) return false;
        }

        // Category filter
        if (categoryFilter !== "ALL" && p.categorySlug !== categoryFilter) {
          return false;
        }

        // Stock filter
        if (stockFilter === "IN_STOCK" && !p.inStock) return false;
        if (stockFilter === "OUT_OF_STOCK" && p.inStock) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortOption === "newest") {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortOption === "price-asc") {
          return a.price - b.price;
        }
        if (sortOption === "price-desc") {
          return b.price - a.price;
        }
        if (sortOption === "title") {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [products, searchQuery, categoryFilter, stockFilter, sortOption]);

  // 3. Quick Toggle In-Stock
  const handleToggleStock = async (product: AdminProduct) => {
    const newStock = !product.inStock;
    setTogglingStockId(product.id);

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, inStock: newStock } : p))
    );

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id, inStock: newStock }),
      });

      if (!res.ok) {
        throw new Error("Failed to update stock");
      }
    } catch (err) {
      console.error("Stock toggle error:", err);
      // Revert optimistic update
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, inStock: product.inStock } : p))
      );
      alert("Failed to update stock status. Please try again.");
    } finally {
      setTogglingStockId(null);
    }
  };

  // 4. Quick Toggle Featured
  const handleToggleFeatured = async (product: AdminProduct) => {
    const newFeatured = !product.isFeatured;
    setTogglingFeaturedId(product.id);

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, isFeatured: newFeatured } : p))
    );

    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: product.id, isFeatured: newFeatured }),
      });

      if (!res.ok) {
        throw new Error("Failed to update featured flag");
      }
    } catch (err) {
      console.error("Featured toggle error:", err);
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, isFeatured: product.isFeatured } : p))
      );
      alert("Failed to update featured status.");
    } finally {
      setTogglingFeaturedId(null);
    }
  };

  // 5. Delete Action
  const confirmDelete = async () => {
    if (!deletingProduct) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin/products?id=${deletingProduct.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete product");
      }

      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete piece. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  // 6. Handle Create / Edit Success from Modal
  const handleFormSuccess = (savedProduct: AdminProduct, mode: "create" | "edit") => {
    if (mode === "create") {
      setProducts((prev) => [savedProduct, ...prev]);
    } else {
      setProducts((prev) =>
        prev.map((p) => (p.id === savedProduct.id ? savedProduct : p))
      );
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* ------------------------------------------------------------- */}
      {/* 1. TOP METRIC SUMMARY CARDS                                    */}
      {/* ------------------------------------------------------------- */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "18px",
        }}
      >
        {/* Total Pieces */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Catalog Total
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "var(--neu-gold)",
              }}
            >
              <Shirt size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "var(--neu-text-primary)", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.total} <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--neu-text-secondary)" }}>pieces</span>
          </div>
        </div>

        {/* In-Stock */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(34, 197, 94, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Available In-Stock
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "#22c55e",
              }}
            >
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "#22c55e", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.inStock}
          </div>
        </div>

        {/* Out-of-Stock */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(245, 158, 11, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Out-of-Stock
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "#f59e0b",
              }}
            >
              <AlertCircle size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "#f59e0b", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.outOfStock}
          </div>
        </div>

        {/* Featured Pieces */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Spotlight &amp; Featured
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "var(--neu-gold)",
              }}
            >
              <Sparkles size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "var(--neu-gold)", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.featured}
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. SEARCH, FILTER & TOOLBAR                                   */}
      {/* ------------------------------------------------------------- */}
      <div
        className="neu-card"
        style={{
          padding: "20px 22px",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          {/* Search Box */}
          <div
            className="neu-inset"
            style={{
              position: "relative",
              flex: "1 1 300px",
              maxWidth: "460px",
              display: "flex",
              alignItems: "center",
              padding: "0 14px",
              borderRadius: "12px",
            }}
          >
            <Search size={17} color="var(--neu-text-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search pieces by title, slug, or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 10px",
                backgroundColor: "transparent",
                border: "none",
                outline: "none",
                color: "var(--neu-text-primary)",
                fontSize: "13px",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--neu-text-secondary)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Right Controls: Sort & Add New Button */}
          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            {/* Sort Dropdown */}
            <div
              className="neu-inset"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "4px 12px",
                borderRadius: "10px",
              }}
            >
              <ArrowUpDown size={14} color="var(--neu-text-secondary)" />
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as "newest" | "price-asc" | "price-desc" | "title")}
                style={{
                  padding: "8px 4px",
                  backgroundColor: "transparent",
                  border: "none",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  cursor: "pointer",
                }}
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="title">Name: A to Z</option>
              </select>
            </div>

            {/* Add New Piece Button (Tactile Gold Hero) */}
            <button
              type="button"
              onClick={() => {
                setProductToEdit(null);
                setIsFormModalOpen(true);
              }}
              className="neu-btn-gold"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 20px",
                borderRadius: "12px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <Plus size={16} strokeWidth={2.5} />
              <span>Add New Piece</span>
            </button>
          </div>
        </div>

        {/* Category Pill Filters */}
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => setCategoryFilter("ALL")}
            className={categoryFilter === "ALL" ? "neu-btn-gold" : "neu-btn"}
            style={{
              padding: "7px 15px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            All Collections ({products.length})
          </button>

          {categories.map((cat) => {
            const isSelected = categoryFilter === cat.slug;
            const count = products.filter((p) => p.categorySlug === cat.slug).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.slug)}
                className={isSelected ? "neu-btn-gold" : "neu-btn"}
                style={{
                  padding: "7px 15px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: isSelected ? 700 : 600,
                  cursor: "pointer",
                }}
              >
                {cat.name} ({count})
              </button>
            );
          })}

          {/* Quick Stock Filter Tabs */}
          <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
            <button
              type="button"
              onClick={() => setStockFilter(stockFilter === "IN_STOCK" ? "ALL" : "IN_STOCK")}
              className={stockFilter === "IN_STOCK" ? "neu-inset" : "neu-btn"}
              style={{
                padding: "7px 14px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                color: stockFilter === "IN_STOCK" ? "#22c55e" : "var(--neu-text-secondary)",
                border: stockFilter === "IN_STOCK" ? "1px solid rgba(34, 197, 94, 0.35)" : undefined,
              }}
            >
              In Stock Only
            </button>
            <button
              type="button"
              onClick={() => setStockFilter(stockFilter === "OUT_OF_STOCK" ? "ALL" : "OUT_OF_STOCK")}
              className={stockFilter === "OUT_OF_STOCK" ? "neu-inset" : "neu-btn"}
              style={{
                padding: "7px 14px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 700,
                cursor: "pointer",
                color: stockFilter === "OUT_OF_STOCK" ? "#d97706" : "var(--neu-text-secondary)",
                border: stockFilter === "OUT_OF_STOCK" ? "1px solid rgba(245, 158, 11, 0.35)" : undefined,
              }}
            >
              Out of Stock Only
            </button>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. PRODUCTS DATA TABLE                                         */}
      {/* ------------------------------------------------------------- */}
      <div
        className="neu-card"
        style={{
          borderRadius: "16px",
          overflow: "hidden",
        }}
      >
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
              fontSize: "13px",
            }}
          >
            <thead>
              <tr
                style={{
                  background: "var(--neu-table-head)",
                  borderBottom: "1px solid var(--neu-border)",
                  color: "var(--neu-text-secondary)",
                  fontSize: "11px",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                }}
              >
                <th style={{ padding: "16px 20px", width: "80px" }}>Piece</th>
                <th style={{ padding: "16px 20px" }}>Title &amp; Category</th>
                <th style={{ padding: "16px 20px" }}>Price &amp; Valuation</th>
                <th style={{ padding: "16px 20px" }}>Sizes</th>
                <th style={{ padding: "16px 20px", textAlign: "center" }}>Featured</th>
                <th style={{ padding: "16px 20px", textAlign: "center" }}>Stock Status</th>
                <th style={{ padding: "16px 20px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: "60px 20px", textAlign: "center" }}>
                    <div style={{ color: "var(--neu-text-secondary)", fontSize: "15px", fontWeight: 600 }}>
                      No pieces found matching your filter criteria.
                    </div>
                    {(searchQuery || categoryFilter !== "ALL" || stockFilter !== "ALL") && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery("");
                          setCategoryFilter("ALL");
                          setStockFilter("ALL");
                        }}
                        className="neu-btn-gold"
                        style={{
                          marginTop: "16px",
                          padding: "8px 20px",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Reset All Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const firstImage = product.images?.[0] || "/images/logo.png";
                  const hasDiscount = product.originalPrice && product.originalPrice > product.price;
                  const discountPercent = hasDiscount
                    ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
                    : 0;

                  return (
                    <tr
                      key={product.id}
                      style={{
                        borderBottom: "1px solid var(--neu-border)",
                        transition: "background-color 0.2s ease",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--neu-table-row-hover)")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      {/* Image Thumbnail */}
                      <td style={{ padding: "14px 20px" }}>
                        <div
                          style={{
                            width: "56px",
                            height: "72px",
                            borderRadius: "10px",
                            overflow: "hidden",
                            backgroundColor: "var(--neu-inset-bg)",
                            border: "1px solid var(--neu-border)",
                            position: "relative",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Image
                            src={firstImage || "/images/logo.png"}
                            alt={product.title}
                            fill
                            sizes="60px"
                            style={{
                              objectFit: "cover",
                            }}
                          />
                          {product.badge && (
                            <div
                              style={{
                                position: "absolute",
                                bottom: "3px",
                                left: "3px",
                                right: "3px",
                                backgroundColor: "rgba(10, 12, 16, 0.88)",
                                color: "#d4af37",
                                fontSize: "8px",
                                fontWeight: 800,
                                textAlign: "center",
                                borderRadius: "4px",
                                padding: "2px 0",
                                textTransform: "uppercase",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {product.badge}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Title & Category */}
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                          <Link
                            href={`/products/${product.slug}`}
                            target="_blank"
                            style={{
                              color: "var(--neu-text-primary)",
                              fontWeight: 700,
                              fontSize: "14px",
                              textDecoration: "none",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              transition: "color 0.15s ease",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--neu-gold)")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--neu-text-primary)")}
                          >
                            <span>{product.title}</span>
                            <ExternalLink size={13} color="var(--neu-text-secondary)" />
                          </Link>

                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <span
                              style={{
                                padding: "3px 9px",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: 700,
                                backgroundColor: "rgba(212, 175, 55, 0.12)",
                                color: "var(--neu-gold)",
                                border: "1px solid rgba(212, 175, 55, 0.25)",
                              }}
                            >
                              {product.categoryName || product.categorySlug}
                            </span>
                            <span style={{ fontSize: "11px", color: "var(--neu-text-muted)", fontFamily: "monospace" }}>
                              /{product.slug}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Price */}
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                          <div style={{ color: "var(--neu-text-primary)", fontWeight: 800, fontSize: "15px" }}>
                            {formatINR(product.price)}
                          </div>
                          {hasDiscount && (
                            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                              <span
                                style={{
                                  fontSize: "12px",
                                  color: "var(--neu-text-muted)",
                                  textDecoration: "line-through",
                                }}
                              >
                                {formatINR(product.originalPrice!)}
                              </span>
                              <span
                                style={{
                                  fontSize: "10px",
                                  fontWeight: 800,
                                  color: "#16a34a",
                                  backgroundColor: "rgba(34, 197, 94, 0.15)",
                                  padding: "1px 6px",
                                  borderRadius: "4px",
                                }}
                              >
                                {discountPercent}% OFF
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Sizes */}
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", maxWidth: "160px" }}>
                          {product.sizes && product.sizes.length > 0 ? (
                            product.sizes.map((sz, idx) => (
                              <span
                                key={idx}
                                className="neu-icon-well"
                                style={{
                                  padding: "3px 8px",
                                  borderRadius: "6px",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  color: "var(--neu-text-primary)",
                                }}
                              >
                                {sz}
                              </span>
                            ))
                          ) : (
                            <span style={{ fontSize: "11px", color: "var(--neu-text-muted)" }}>Bespoke</span>
                          )}
                        </div>
                      </td>

                      {/* Featured Toggle Star */}
                      <td style={{ padding: "14px 20px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(product)}
                          disabled={togglingFeaturedId === product.id}
                          title={product.isFeatured ? "Featured on Spotlight (Click to disable)" : "Click to mark as Featured"}
                          className="neu-btn"
                          style={{
                            cursor: "pointer",
                            width: "36px",
                            height: "36px",
                            borderRadius: "10px",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: product.isFeatured ? "var(--neu-gold)" : "var(--neu-text-muted)",
                          }}
                        >
                          {togglingFeaturedId === product.id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <Sparkles
                              size={18}
                              fill={product.isFeatured ? "var(--neu-gold)" : "none"}
                              strokeWidth={1.8}
                            />
                          )}
                        </button>
                      </td>

                      {/* Stock Switch Toggle */}
                      <td style={{ padding: "14px 20px", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleToggleStock(product)}
                          disabled={togglingStockId === product.id}
                          className={product.inStock ? "neu-btn" : "neu-inset"}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            padding: "6px 14px",
                            borderRadius: "20px",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                            color: product.inStock ? "#22c55e" : "#d97706",
                            border: "1px solid var(--neu-border)",
                          }}
                        >
                          {togglingStockId === product.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : product.inStock ? (
                            <CheckCircle2 size={13} />
                          ) : (
                            <AlertCircle size={13} />
                          )}
                          <span>{product.inStock ? "In Stock" : "Out of Stock"}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "14px 20px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                          {/* View Storefront */}
                          <Link
                            href={`/products/${product.slug}`}
                            target="_blank"
                            title="View on Live Store"
                            className="neu-btn"
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              color: "var(--neu-text-secondary)",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              textDecoration: "none",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--neu-text-primary)")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--neu-text-secondary)")}
                          >
                            <Eye size={15} />
                          </Link>

                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => {
                              setProductToEdit(product);
                              setIsFormModalOpen(true);
                            }}
                            title="Edit Piece Details"
                            className="neu-btn"
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              color: "#3b82f6",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Edit size={15} />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            title="Delete Piece"
                            className="neu-btn"
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              color: "var(--neu-text-secondary)",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--neu-text-secondary)")}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 4. DELETE CONFIRMATION MODAL                                  */}
      {/* ------------------------------------------------------------- */}
      {deletingProduct && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
        >
          <div
            className="neu-card"
            style={{
              padding: "28px",
              maxWidth: "460px",
              width: "100%",
              backgroundColor: "var(--neu-modal-bg)",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.16)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "18px" }}>
              <div
                className="neu-icon-well"
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "12px",
                  color: "#ef4444",
                }}
              >
                <Trash2 size={22} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                  Delete Bespoke Piece?
                </h3>
                <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                  This action permanently removes the item from the catalog.
                </p>
              </div>
            </div>

            <div
              className="neu-inset"
              style={{
                borderRadius: "10px",
                padding: "14px 16px",
                marginBottom: "22px",
              }}
            >
              <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                {deletingProduct.title}
              </div>
              <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "3px" }}>
                Price: {formatINR(deletingProduct.price)} • Category: {deletingProduct.categoryName}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                disabled={isDeleting}
                className="neu-btn"
                style={{
                  padding: "10px 18px",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting}
                style={{
                  padding: "10px 20px",
                  borderRadius: "10px",
                  backgroundColor: "#dc2626",
                  color: "#ffffff",
                  border: "none",
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                }}
              >
                {isDeleting && <Loader2 size={15} className="animate-spin" />}
                <span>{isDeleting ? "Deleting..." : "Yes, Delete Piece"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. ADD / EDIT PRODUCT MODAL (WITH R2 UPLOADER)                */}
      {/* ------------------------------------------------------------- */}
      <ProductFormModal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setProductToEdit(null);
        }}
        categories={categories}
        productToEdit={productToEdit}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
}
