"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FolderTree,
  Plus,
  ExternalLink,
  Edit,
  Trash2,
  UploadCloud,
  Loader2,
  X,
  Check,
  Layers,
  Shirt,
  Sparkles,
  AlertCircle,
  Eye,
  Search,
} from "lucide-react";

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  subtitle?: string | null;
  bannerImg?: string | null;
  createdAt: string | Date;
  updatedAt?: string | Date;
  _count?: {
    products: number;
  };
}

interface AdminCategoriesManagerProps {
  initialCategories: CategoryItem[];
}

export default function AdminCategoriesManager({
  initialCategories,
}: AdminCategoriesManagerProps) {
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<CategoryItem | null>(null);

  // Form states
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formSubtitle, setFormSubtitle] = useState("");
  const [formBannerImg, setFormBannerImg] = useState("");
  const [manualBannerUrl, setManualBannerUrl] = useState("");

  // Loading & error states
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete modal state
  const [deletingCategory, setDeletingCategory] = useState<CategoryItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // 1. Metric calculations
  const stats = useMemo(() => {
    const totalCategories = categories.length;
    const totalProducts = categories.reduce(
      (acc, c) => acc + (c._count?.products || 0),
      0
    );

    const sortedByProducts = [...categories].sort(
      (a, b) => (b._count?.products || 0) - (a._count?.products || 0)
    );
    const topCategory = sortedByProducts[0] || null;

    return { totalCategories, totalProducts, topCategory };
  }, [categories]);

  // 2. Filtered categories
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const q = searchQuery.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.subtitle?.toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setCategoryToEdit(null);
    setFormName("");
    setFormSlug("");
    setFormSubtitle("");
    setFormBannerImg("/images/shop/file/lookbook-sherwani.jpg");
    setManualBannerUrl("");
    setFormError("");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (cat: CategoryItem) => {
    setCategoryToEdit(cat);
    setFormName(cat.name);
    setFormSlug(cat.slug);
    setFormSubtitle(cat.subtitle || "");
    setFormBannerImg(cat.bannerImg || "/images/shop/file/lookbook-sherwani.jpg");
    setManualBannerUrl("");
    setFormError("");
    setIsModalOpen(true);
  };

  // Upload Banner directly to Cloudflare R2
  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file (.jpg, .png, .webp)");
      return;
    }

    try {
      setIsUploadingBanner(true);
      setFormError("");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "categories");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload banner to Cloudflare R2");
      }

      setFormBannerImg(data.publicUrl);
    } catch (err: unknown) {
      console.error("Banner upload error:", err);
      setFormError(err instanceof Error ? err.message : "Failed to upload banner");
    } finally {
      setIsUploadingBanner(false);
      e.target.value = "";
    }
  };

  // Add manual banner URL
  const handleAddManualBanner = () => {
    const trimmed = manualBannerUrl.trim();
    if (!trimmed) return;
    setFormBannerImg(trimmed);
    setManualBannerUrl("");
  };

  // Handle Form Submission (Create or Edit)
  const handleSubmitCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formName.trim()) {
      setFormError("Collection name is required");
      return;
    }

    setIsSubmitting(true);

    try {
      let res;
      if (categoryToEdit) {
        // Edit mode (PATCH)
        res = await fetch("/api/admin/categories", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: categoryToEdit.id,
            name: formName.trim(),
            subtitle: formSubtitle.trim(),
            bannerImg: formBannerImg.trim(),
          }),
        });
      } else {
        // Create mode (POST)
        res = await fetch("/api/admin/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            slug: formSlug.trim() || undefined,
            subtitle: formSubtitle.trim(),
            bannerImg: formBannerImg.trim(),
          }),
        });
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save category");
      }

      if (categoryToEdit) {
        setCategories((prev) =>
          prev.map((c) => (c.id === data.category.id ? data.category : c))
        );
      } else {
        setCategories((prev) => [...prev, data.category]);
      }

      setIsModalOpen(false);
    } catch (err: unknown) {
      console.error("Save category error:", err);
      setFormError(err instanceof Error ? err.message : "An error occurred while saving the collection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Category
  const confirmDeleteCategory = async () => {
    if (!deletingCategory) return;
    setIsDeleting(true);
    setDeleteError("");

    try {
      const res = await fetch(`/api/admin/categories?id=${deletingCategory.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to delete category");
      }

      setCategories((prev) => prev.filter((c) => c.id !== deletingCategory.id));
      setDeletingCategory(null);
    } catch (err: unknown) {
      console.error("Delete error:", err);
      setDeleteError(err instanceof Error ? err.message : "Failed to delete category.");
    } finally {
      setIsDeleting(false);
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
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "18px",
        }}
      >
        {/* Total Collections */}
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
              Active Collections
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
              <FolderTree size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "var(--neu-text-primary)", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.totalCategories} <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--neu-text-secondary)" }}>categories</span>
          </div>
        </div>

        {/* Total Products Categorized */}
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
              Categorized Outfits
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
              <Shirt size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "#22c55e", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.totalProducts} <span style={{ fontSize: "14px", fontWeight: 500, color: "var(--neu-text-secondary)" }}>pieces live</span>
          </div>
        </div>

        {/* Flagship Collection */}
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
              Largest Collection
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
          <div style={{ fontSize: "20px", fontWeight: 800, color: "var(--neu-text-primary)", marginTop: "10px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {stats.topCategory?.name || "N/A"}{" "}
            <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--neu-gold)" }}>
              ({stats.topCategory?._count?.products || 0} pieces)
            </span>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 2. TOOLBAR: SEARCH & CREATE BUTTON                            */}
      {/* ------------------------------------------------------------- */}
      <div
        className="neu-card"
        style={{
          padding: "18px 22px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        {/* Search */}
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
            placeholder="Search collections by name or slug..."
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

        {/* Create Button (Tactile Gold Hero) */}
        <button
          type="button"
          onClick={handleOpenCreateModal}
          className="neu-btn-gold"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "11px 22px",
            borderRadius: "12px",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>Add New Collection</span>
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 3. CATEGORIES VISUAL CARDS GRID                               */}
      {/* ------------------------------------------------------------- */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
          gap: "22px",
        }}
      >
        {filteredCategories.map((cat) => {
          const productCount = cat._count?.products || 0;
          const banner = cat.bannerImg || "/images/shop/file/lookbook-sherwani.jpg";

          return (
            <div
              key={cat.id}
              className="neu-card"
              style={{
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                borderRadius: "16px",
              }}
            >
              {/* Banner Image Preview Container */}
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "175px",
                  backgroundColor: "var(--neu-inset-bg)",
                  overflow: "hidden",
                }}
              >
                <Image
                  src={banner || "/images/shop/file/lookbook-sherwani.jpg"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  style={{
                    objectFit: "cover",
                  }}
                />

                {/* Gradient overlay for readability */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(to top, rgba(19, 22, 28, 0.92) 0%, rgba(19, 22, 28, 0.25) 60%, rgba(0,0,0,0.45) 100%)",
                  }}
                />

                {/* Top Badge: Product Count */}
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    backgroundColor: "rgba(10, 12, 16, 0.78)",
                    backdropFilter: "blur(6px)",
                    border: "1px solid rgba(212, 175, 55, 0.4)",
                    color: "#f6e082",
                    fontSize: "11px",
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <Shirt size={12} color="#d4af37" />
                  <span>{productCount} {productCount === 1 ? "Piece" : "Pieces"}</span>
                </div>

                {/* Bottom Left: Title & Slug inside banner */}
                <div style={{ position: "absolute", bottom: "14px", left: "18px", right: "18px" }}>
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "19px",
                      fontWeight: 800,
                      color: "#ffffff",
                      letterSpacing: "-0.2px",
                    }}
                  >
                    {cat.name}
                  </h3>
                  <div
                    style={{
                      fontSize: "12px",
                      color: "#f6e082",
                      fontFamily: "monospace",
                      marginTop: "3px",
                      fontWeight: 600,
                    }}
                  >
                    /collections/{cat.slug}
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div
                style={{
                  padding: "18px 20px",
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  justifyContent: "space-between",
                  gap: "16px",
                }}
              >
                {/* Subtitle */}
                <p
                  style={{
                    margin: 0,
                    fontSize: "12px",
                    color: "var(--neu-text-secondary)",
                    lineHeight: "1.6",
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {cat.subtitle || "Handcrafted haute couture collection tailored for royalty."}
                </p>

                {/* Card Actions Footer */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingTop: "14px",
                    borderTop: "1px solid var(--neu-border)",
                  }}
                >
                  {/* View Live Storefront Button */}
                  <Link
                    href={`/collections/${cat.slug}`}
                    target="_blank"
                    className="neu-btn"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "12px",
                      fontWeight: 600,
                      padding: "7px 12px",
                      borderRadius: "10px",
                      textDecoration: "none",
                    }}
                  >
                    <Eye size={13} />
                    <span>View Live</span>
                    <ExternalLink size={11} color="var(--neu-text-secondary)" />
                  </Link>

                  {/* Edit & Delete Action Buttons */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(cat)}
                      className="neu-btn"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "7px 14px",
                        borderRadius: "10px",
                        color: "#3b82f6",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      <Edit size={13} />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeletingCategory(cat);
                      }}
                      className="neu-btn"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "34px",
                        height: "34px",
                        borderRadius: "10px",
                        color: "var(--neu-text-secondary)",
                        cursor: "pointer",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "var(--neu-text-secondary)")}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* 4. ADD / EDIT CATEGORY MODAL (WITH R2 BANNER UPLOADER)        */}
      {/* ------------------------------------------------------------- */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            className="neu-card"
            style={{
              width: "100%",
              maxWidth: "600px",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              backgroundColor: "var(--neu-modal-bg)",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.16)",
              overflow: "hidden",
              borderRadius: "16px",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "20px 24px",
                borderBottom: "1px solid var(--neu-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div
                  className="neu-icon-well"
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "10px",
                    color: "var(--neu-gold)",
                  }}
                >
                  <FolderTree size={20} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "var(--neu-text-primary)", letterSpacing: "-0.2px" }}>
                    {categoryToEdit ? "Edit Atelier Collection" : "Add New Collection"}
                  </h2>
                  <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                    {categoryToEdit
                      ? "Update collection banner, title and descriptive subtitle"
                      : "Create a new catalog category and upload cover imagery"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="neu-btn"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--neu-text-secondary)",
                  cursor: "pointer",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmitCategory}
              style={{
                padding: "22px 24px",
                overflowY: "auto",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              {formError && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "12px 16px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(239, 68, 68, 0.15)",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                    color: "#f87171",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  <AlertCircle size={16} />
                  <span>{formError}</span>
                </div>
              )}

              {/* Name */}
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Collection Name <span style={{ color: "var(--neu-gold)" }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Safas &amp; Pagris"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="neu-inset"
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    color: "var(--neu-text-primary)",
                    fontSize: "14px",
                    outline: "none",
                    borderRadius: "10px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Custom Slug (Only in create mode) */}
              {!categoryToEdit && (
                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                    URL Slug <span style={{ color: "var(--neu-text-muted)", fontWeight: 400 }}>(Optional - auto-generated if left blank)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. royal-safas"
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                    className="neu-inset"
                    style={{
                      width: "100%",
                      padding: "12px 16px",
                      color: "var(--neu-text-primary)",
                      fontSize: "14px",
                      outline: "none",
                      borderRadius: "10px",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              )}

              {/* Subtitle */}
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Descriptive Subtitle
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Handcrafted royal headwear and jewelry tailored for royal groom ensembles."
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  className="neu-inset"
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    color: "var(--neu-text-primary)",
                    fontSize: "13px",
                    outline: "none",
                    resize: "vertical",
                    borderRadius: "10px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Banner Photo (R2 Uploader + Preview) */}
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Wide Collection Banner (Cloudflare R2)
                </label>

                {/* Banner Preview */}
                {formBannerImg && (
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: "125px",
                      borderRadius: "12px",
                      overflow: "hidden",
                      border: "1px solid var(--neu-border)",
                      marginBottom: "12px",
                      backgroundColor: "var(--neu-inset-bg)",
                    }}
                  >
                    <Image
                      src={formBannerImg || "/images/shop/file/lookbook-sherwani.jpg"}
                      alt="Banner Preview"
                      fill
                      sizes="400px"
                      unoptimized={formBannerImg.startsWith("blob:") || formBannerImg.startsWith("data:")}
                      style={{ objectFit: "cover" }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: "8px",
                        left: "10px",
                        backgroundColor: "rgba(10, 12, 16, 0.8)",
                        color: "#d4af37",
                        fontSize: "10px",
                        fontWeight: 800,
                        padding: "3px 8px",
                        borderRadius: "4px",
                        border: "1px solid rgba(212, 175, 55, 0.3)",
                      }}
                    >
                      Active Banner Preview
                    </div>
                  </div>
                )}

                {/* Upload Zone */}
                <div
                  className="neu-inset"
                  style={{
                    border: "2px dashed rgba(212, 175, 55, 0.35)",
                    borderRadius: "12px",
                    padding: "20px 16px",
                    textAlign: "center",
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    disabled={isUploadingBanner}
                    style={{
                      position: "absolute",
                      inset: 0,
                      opacity: 0,
                      cursor: isUploadingBanner ? "not-allowed" : "pointer",
                      width: "100%",
                      height: "100%",
                    }}
                  />
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", pointerEvents: "none" }}>
                    {isUploadingBanner ? (
                      <>
                        <Loader2 size={24} color="#d4af37" className="animate-spin" />
                        <span style={{ fontSize: "13px", fontWeight: 700, color: "#d4af37" }}>
                          Uploading banner to Cloudflare R2...
                        </span>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={24} color="var(--neu-gold)" />
                        <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                          Click or drag banner image to upload
                        </span>
                        <span style={{ fontSize: "11px", color: "var(--neu-text-secondary)" }}>
                          Recommended: 1920×600 landscape (JPEG, PNG, WEBP)
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Or paste manual URL */}
                <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                  <input
                    type="text"
                    placeholder="Or paste an image URL directly..."
                    value={manualBannerUrl}
                    onChange={(e) => setManualBannerUrl(e.target.value)}
                    className="neu-inset"
                    style={{
                      flex: 1,
                      padding: "10px 14px",
                      color: "var(--neu-text-primary)",
                      fontSize: "13px",
                      outline: "none",
                      borderRadius: "10px",
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddManualBanner}
                    className="neu-btn"
                    style={{
                      padding: "10px 16px",
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      borderRadius: "10px",
                    }}
                  >
                    Set URL
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  paddingTop: "14px",
                  borderTop: "1px solid var(--neu-border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isSubmitting}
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
                  type="submit"
                  disabled={isSubmitting || isUploadingBanner}
                  className="neu-btn-gold"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 22px",
                    fontSize: "13px",
                    fontWeight: 800,
                    cursor: isSubmitting || isUploadingBanner ? "not-allowed" : "pointer",
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} strokeWidth={2.4} />
                      <span>{categoryToEdit ? "Update Collection" : "Publish Collection"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* 5. DELETE CATEGORY CONFIRMATION MODAL                         */}
      {/* ------------------------------------------------------------- */}
      {deletingCategory && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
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
                  Delete Collection?
                </h3>
                <p style={{ margin: "2px 0 0", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                  Are you sure you want to remove this category?
                </p>
              </div>
            </div>

            <div
              className="neu-inset"
              style={{
                borderRadius: "10px",
                padding: "14px 16px",
                marginBottom: "18px",
              }}
            >
              <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                {deletingCategory.name}
              </div>
              <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "3px" }}>
                Current live pieces:{" "}
                <strong style={{ color: deletingCategory._count?.products ? "#d97706" : "#22c55e" }}>
                  {deletingCategory._count?.products || 0} pieces
                </strong>
              </div>
            </div>

            {deleteError && (
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(239, 68, 68, 0.15)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#f87171",
                  fontSize: "12px",
                  marginBottom: "18px",
                  lineHeight: "1.4",
                }}
              >
                {deleteError}
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
              <button
                type="button"
                onClick={() => {
                  setDeletingCategory(null);
                  setDeleteError("");
                }}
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
                onClick={confirmDeleteCategory}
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
                <span>{isDeleting ? "Deleting..." : "Yes, Delete Category"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
