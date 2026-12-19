"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import {
  X,
  UploadCloud,
  Loader2,
  Trash2,
  Star,
  Plus,
  Check,
  Image as ImageIcon,
  Sparkles,
  AlertCircle,
  Tag,
  Shirt,
  DollarSign,
  Layers,
} from "lucide-react";
import { AdminProduct, ProductCategory } from "./AdminProductsManager";

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: ProductCategory[];
  productToEdit?: AdminProduct | null;
  onSuccess: (product: AdminProduct, mode: "create" | "edit") => void;
}

const STANDARD_SIZES = ["36", "38", "40", "42", "44", "46", "Bespoke"];
const BADGE_PRESETS = [
  "Best seller",
  "New Arrival",
  "Trending",
  "Haute Couture",
  "Royal Edition",
  "Wedding Special",
];

export default function ProductFormModal({
  isOpen,
  onClose,
  categories,
  productToEdit,
  onSuccess,
}: ProductFormModalProps) {
  const isEditMode = Boolean(productToEdit);

  // Form States
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [badge, setBadge] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [inStock, setInStock] = useState(true);

  // Array states
  const [images, setImages] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>(["38", "40", "42", "44"]);
  const [colorsInput, setColorsInput] = useState("");
  const [craftsmanshipInput, setCraftsmanshipInput] = useState("");
  const [materialsInput, setMaterialsInput] = useState("");

  // External URL input
  const [manualImageUrl, setManualImageUrl] = useState("");

  // UI state
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Populate or reset form whenever modal opens or productToEdit changes
  useEffect(() => {
    if (!isOpen) return;

    queueMicrotask(() => {
      if (productToEdit) {
        setTitle(productToEdit.title || "");
        setSlug(productToEdit.slug || "");
        setCategorySlug(productToEdit.categorySlug || categories[0]?.slug || "");
        setPrice(productToEdit.price ? String(productToEdit.price) : "");
        setOriginalPrice(productToEdit.originalPrice ? String(productToEdit.originalPrice) : "");
        setBadge(productToEdit.badge || "");
        setShortDesc(productToEdit.shortDesc || "");
        setDescription(productToEdit.description || "");
        setIsFeatured(Boolean(productToEdit.isFeatured));
        setInStock(Boolean(productToEdit.inStock));
        setImages(productToEdit.images || []);
        setSizes(productToEdit.sizes || ["38", "40", "42", "44"]);
        setColorsInput((productToEdit.colors || []).join(", "));
        setCraftsmanshipInput((productToEdit.craftsmanship || []).join("\n"));
        setMaterialsInput((productToEdit.materials || []).join("\n"));
      } else {
        // Create mode reset
        setTitle("");
        setSlug("");
        setCategorySlug(categories[0]?.slug || "sherwani");
        setPrice("");
        setOriginalPrice("");
        setBadge("");
        setShortDesc("");
        setDescription("");
        setIsFeatured(false);
        setInStock(true);
        setImages([]);
        setSizes(["38", "40", "42", "44"]);
        setColorsInput("Imperial Gold, Champagne Cream");
        setCraftsmanshipInput(
          "Handcrafted zardozi bullion embroidery\nSculpted bandhgala collar with canvas support\nPure breathable cupro silk inner lining"
        );
        setMaterialsInput("100% Pure Raw Silk\nMetallic Gold Wire Thread");
      }

      setManualImageUrl("");
      setErrorMessage("");
    });
  }, [isOpen, productToEdit, categories]);

  if (!isOpen) return null;

  // Handle Multi-file R2 Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setErrorMessage("");

    try {
      const uploadedUrls: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith("image/")) continue;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "products");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();
        if (res.ok && data.success && data.publicUrl) {
          uploadedUrls.push(data.publicUrl);
        } else {
          console.warn("Upload issue for file:", file.name, data);
        }
      }

      if (uploadedUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedUrls]);
      } else {
        setErrorMessage("Could not upload selected photos. Please check file format.");
      }
    } catch (err) {
      console.error("Image upload error:", err);
      setErrorMessage("Error uploading image to Cloudflare R2.");
    } finally {
      setIsUploading(false);
      // Reset input
      e.target.value = "";
    }
  };

  // Add Manual Image URL
  const handleAddManualUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("/")) {
      setErrorMessage("Please enter a valid image URL starting with http:// or /");
      return;
    }
    setImages((prev) => [...prev, trimmed]);
    setManualImageUrl("");
    setErrorMessage("");
  };

  // Set image as cover (move to index 0)
  const handleMakeCover = (index: number) => {
    if (index === 0) return;
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      return [item, ...copy];
    });
  };

  // Remove image
  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Toggle standard sizes
  const handleToggleSize = (sz: string) => {
    setSizes((prev) =>
      prev.includes(sz) ? prev.filter((s) => s !== sz) : [...prev, sz]
    );
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!title.trim()) {
      setErrorMessage("Please enter product title.");
      return;
    }

    if (!categorySlug) {
      setErrorMessage("Please select a category.");
      return;
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage("Please enter a valid selling price.");
      return;
    }

    const parsedOriginalPrice = originalPrice ? parseFloat(originalPrice) : null;
    if (parsedOriginalPrice !== null && parsedOriginalPrice < parsedPrice) {
      setErrorMessage("Original price must be greater than or equal to selling price.");
      return;
    }

    if (images.length === 0) {
      setErrorMessage("Please upload at least 1 photo for this haute couture piece.");
      return;
    }

    setIsSubmitting(true);

    try {
      const colors = colorsInput
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      const craftsmanship = craftsmanshipInput
        .split("\n")
        .map((c) => c.trim())
        .filter(Boolean);

      const materials = materialsInput
        .split("\n")
        .map((m) => m.trim())
        .filter(Boolean);

      const payload: Record<string, unknown> = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        categorySlug,
        price: parsedPrice,
        originalPrice: parsedOriginalPrice,
        images,
        sizes,
        colors,
        badge: badge.trim() || null,
        shortDesc: shortDesc.trim() || `${title.trim()} handcrafted by Alsh Designer atelier.`,
        description: description.trim() || shortDesc.trim() || `${title.trim()} royal creation.`,
        craftsmanship,
        materials,
        isFeatured,
        inStock,
      };

      let res;
      if (isEditMode && productToEdit) {
        payload.id = productToEdit.id;
        res = await fetch("/api/admin/products", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save product");
      }

      onSuccess(data.product, isEditMode ? "edit" : "create");
      onClose();
    } catch (err: unknown) {
      console.error("Save product error:", err);
      setErrorMessage(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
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
          maxWidth: "760px",
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          backgroundColor: "var(--neu-modal-bg)",
          padding: 0,
        }}
      >
        {/* Modal Header */}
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
            <div className="neu-icon-well" style={{ color: "var(--neu-gold)", width: "38px", height: "38px" }}>
              <Shirt size={19} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "var(--neu-text-primary)", letterSpacing: "0.2px" }}>
                {isEditMode ? "Edit Haute Couture Piece" : "Add New Bespoke Piece"}
              </h2>
              <p style={{ margin: 0, fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
                {isEditMode
                  ? "Update pricing, photos, craftsmanship, and availability"
                  : "Upload photos to Cloudflare R2 and publish to the live atelier store"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="neu-btn"
            style={{
              width: "32px",
              height: "32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--neu-text-secondary)",
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <form
          onSubmit={handleSubmit}
          style={{
            padding: "24px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "20px",
          }}
        >
          {errorMessage && (
            <div
              className="neu-inset"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "12px 16px",
                borderRadius: "10px",
                color: "#f87171",
                fontSize: "13px",
                fontWeight: 600,
                border: "1px solid rgba(248, 81, 73, 0.25)",
              }}
            >
              <AlertCircle size={16} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 1. Title & Category Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Piece Title <span style={{ color: "var(--neu-gold)" }}>*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Royal Emerald Hand-Embroidered Sherwani"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Category <span style={{ color: "var(--neu-gold)" }}>*</span>
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  cursor: "pointer",
                  boxSizing: "border-box",
                }}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Pricing Row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Selling Price (₹) <span style={{ color: "var(--neu-gold)" }}>*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                step="1"
                placeholder="e.g. 45000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Original Price (₹) <span style={{ color: "var(--neu-text-muted)", fontWeight: 400 }}>(Discount)</span>
              </label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 55000"
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Luxury Badge Tag
              </label>
              <input
                type="text"
                placeholder="e.g. Best seller, Trending"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                list="badge-suggestions"
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <datalist id="badge-suggestions">
                {BADGE_PRESETS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
          </div>

          {/* 3. CLOUDFLARE R2 PHOTO UPLOADER */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)" }}>
                Atelier Imagery (Cloudflare R2) <span style={{ color: "var(--neu-gold)" }}>* ({images.length} photos)</span>
              </label>
              <span style={{ fontSize: "11px", color: "var(--neu-text-muted)" }}>First photo is the primary storefront cover</span>
            </div>

            {/* Drag & drop upload area */}
            <div
              className="neu-inset"
              style={{
                borderRadius: "12px",
                padding: "24px 20px",
                textAlign: "center",
                cursor: "pointer",
                position: "relative",
              }}
            >
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileUpload}
                disabled={isUploading}
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: 0,
                  cursor: isUploading ? "not-allowed" : "pointer",
                  width: "100%",
                  height: "100%",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", pointerEvents: "none" }}>
                {isUploading ? (
                  <>
                    <Loader2 size={26} color="var(--neu-gold)" className="animate-spin" />
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--neu-gold)" }}>
                      Uploading high-res photos to Cloudflare R2...
                    </span>
                  </>
                ) : (
                  <>
                    <div className="neu-icon-well" style={{ color: "var(--neu-gold)", width: "44px", height: "44px" }}>
                      <UploadCloud size={22} />
                    </div>
                    <div>
                      <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                        Click to select or drag &amp; drop photos
                      </div>
                      <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
                        Supports JPEG, PNG, WEBP, AVIF (Multiple images allowed)
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Manual Image URL Adder */}
            <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
              <input
                type="text"
                placeholder="Or paste an image URL directly..."
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                className="neu-inset"
                style={{
                  flex: 1,
                  padding: "10px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "12px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
              <button
                type="button"
                onClick={handleAddManualUrl}
                className="neu-btn"
                style={{
                  padding: "10px 18px",
                  color: "var(--neu-text-primary)",
                  fontSize: "12px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                }}
              >
                + Add URL
              </button>
            </div>

            {/* Uploaded Images Gallery Strip */}
            {images.length > 0 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(105px, 1fr))",
                  gap: "12px",
                  marginTop: "14px",
                }}
              >
                {images.map((imgUrl, idx) => {
                  const isPrimary = idx === 0;
                  return (
                    <div
                      key={idx}
                      className="neu-card"
                      style={{
                        position: "relative",
                        aspectRatio: "3/4",
                        borderRadius: "10px",
                        overflow: "hidden",
                        padding: 0,
                        border: isPrimary ? "2px solid var(--neu-gold)" : "1px solid var(--neu-border)",
                      }}
                    >
                      <Image
                        src={imgUrl || "/images/logo.png"}
                        alt={`Photo ${idx + 1}`}
                        fill
                        sizes="120px"
                        unoptimized={imgUrl.startsWith("blob:") || imgUrl.startsWith("data:")}
                        style={{ objectFit: "cover" }}
                      />

                      {/* Primary Badge */}
                      {isPrimary ? (
                        <div
                          style={{
                            position: "absolute",
                            top: "6px",
                            left: "6px",
                            backgroundColor: "#d4af37",
                            color: "#0d1117",
                            fontSize: "9px",
                            fontWeight: 800,
                            padding: "3px 7px",
                            borderRadius: "5px",
                            textTransform: "uppercase",
                            letterSpacing: "0.4px",
                          }}
                        >
                          Cover
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleMakeCover(idx)}
                          title="Make Primary Cover"
                          style={{
                            position: "absolute",
                            bottom: "6px",
                            left: "6px",
                            backgroundColor: "rgba(13, 17, 23, 0.85)",
                            color: "#d4af37",
                            border: "1px solid rgba(212, 175, 55, 0.4)",
                            fontSize: "9px",
                            fontWeight: 700,
                            padding: "3px 7px",
                            borderRadius: "5px",
                            cursor: "pointer",
                            backdropFilter: "blur(4px)",
                          }}
                        >
                          Set Cover
                        </button>
                      )}

                      {/* Delete Photo Button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        title="Remove Photo"
                        style={{
                          position: "absolute",
                          top: "6px",
                          right: "6px",
                          width: "24px",
                          height: "24px",
                          borderRadius: "50%",
                          backgroundColor: "rgba(13, 17, 23, 0.85)",
                          color: "#f87171",
                          border: "1px solid rgba(248, 81, 73, 0.3)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          cursor: "pointer",
                        }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Sizes & Colors */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Available Sizes
              </label>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {STANDARD_SIZES.map((sz) => {
                  const isSelected = sizes.includes(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handleToggleSize(sz)}
                      className={isSelected ? "neu-btn neu-btn-gold" : "neu-btn"}
                      style={{
                        padding: "6px 14px",
                        fontSize: "12px",
                        fontWeight: 600,
                      }}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Colors / Shades <span style={{ color: "var(--neu-text-muted)", fontWeight: 400 }}>(Comma separated)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Imperial Gold, Midnight Navy, Ivory"
                value={colorsInput}
                onChange={(e) => setColorsInput(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          {/* 5. Descriptions */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Short Headline Summary
              </label>
              <textarea
                rows={3}
                placeholder="Brief one-line summary for product card..."
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Full Atelier Description
              </label>
              <textarea
                rows={3}
                placeholder="Full royal narrative, fabric drape, and silhouette details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "13px",
                  outline: "none",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          {/* 6. Craftsmanship & Materials */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Craftsmanship Highlights <span style={{ color: "var(--neu-text-muted)", fontWeight: 400 }}>(1 per line)</span>
              </label>
              <textarea
                rows={3}
                placeholder="180+ hours of artisan bullion embroidery&#10;Internal canvas structured collar"
                value={craftsmanshipInput}
                onChange={(e) => setCraftsmanshipInput(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "12px",
                  outline: "none",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                Fabrics &amp; Materials <span style={{ color: "var(--neu-text-muted)", fontWeight: 400 }}>(1 per line)</span>
              </label>
              <textarea
                rows={3}
                placeholder="100% Pure Mulberry &amp; Banarasi Raw Silk&#10;Metallic filament gold wire&#10;Dry clean only"
                value={materialsInput}
                onChange={(e) => setMaterialsInput(e.target.value)}
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  color: "var(--neu-text-primary)",
                  fontSize: "12px",
                  outline: "none",
                  resize: "vertical",
                  boxSizing: "border-box",
                }}
              />
            </div>
          </div>

          {/* 7. Availability Toggles */}
          <div
            className="neu-inset"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "28px",
              padding: "16px 20px",
              borderRadius: "10px",
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", color: "var(--neu-text-primary)" }}>
              <input
                type="checkbox"
                checked={inStock}
                onChange={(e) => setInStock(e.target.checked)}
                style={{ accentColor: "#22c55e", width: "16px", height: "16px" }}
              />
              <span>In Stock for Immediate Order</span>
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", color: "var(--neu-text-primary)" }}>
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                style={{ accentColor: "var(--neu-gold)", width: "16px", height: "16px" }}
              />
              <span>Feature on Atelier Spotlight</span>
            </label>
          </div>

          {/* Form Actions Footer */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: "12px",
              paddingTop: "12px",
              borderTop: "1px solid var(--neu-border)",
            }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="neu-btn"
              style={{
                padding: "10px 20px",
                color: "var(--neu-text-secondary)",
                fontSize: "13px",
                fontWeight: 600,
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="neu-btn neu-btn-gold"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "11px 26px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: isSubmitting || isUploading ? "not-allowed" : "pointer",
                opacity: isSubmitting || isUploading ? 0.7 : 1,
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Saving Piece...</span>
                </>
              ) : (
                <>
                  <Check size={16} strokeWidth={2.4} />
                  <span>{isEditMode ? "Save Changes" : "Publish to Catalog"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
