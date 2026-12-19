"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Film,
  Plus,
  Trash2,
  ExternalLink,
  Eye,
  EyeOff,
  Sparkles,
  X,
  Play,
  Check,
  ShoppingBag,
  UploadCloud,
  Loader2,
  Video,
  Image as ImageIcon,
} from "lucide-react";

interface ProductOption {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: string[];
}

interface ReelItem {
  id: string;
  title: string;
  reelUrl: string;
  videoUrl?: string | null;
  thumbnailUrl: string;
  caption?: string | null;
  productId?: string | null;
  isActive: boolean;
  orderIndex: number;
  product?: {
    id: string;
    slug: string;
    title: string;
    price: number;
    images: string[];
  } | null;
}

interface AdminReelsManagerProps {
  initialReels: ReelItem[];
  products: ProductOption[];
}

export default function AdminReelsManager({
  initialReels,
  products,
}: AdminReelsManagerProps) {
  const [reels, setReels] = useState<ReelItem[]>(initialReels);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewReel, setPreviewReel] = useState<ReelItem | null>(null);

  // Form state
  const [formTitle, setFormTitle] = useState("");
  const [formReelUrl, setFormReelUrl] = useState("");
  const [formVideoUrl, setFormVideoUrl] = useState("");
  const [formThumbnailUrl, setFormThumbnailUrl] = useState("");
  const [formCaption, setFormCaption] = useState("");
  const [formProductId, setFormProductId] = useState("");
  const [formOrderIndex, setFormOrderIndex] = useState(reels.length + 1);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formError, setFormError] = useState("");

  // Upload states
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);

  const handleOpenAddModal = () => {
    setFormTitle("");
    setFormReelUrl("");
    setFormVideoUrl("");
    setFormThumbnailUrl("");
    setFormCaption("");
    setFormProductId("");
    setFormOrderIndex(reels.length + 1);
    setFormIsActive(true);
    setFormError("");
    setIsModalOpen(true);
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setFormError("Please select a valid video file (.mp4, .mov, .webm)");
      return;
    }

    try {
      setIsUploadingVideo(true);
      setFormError("");

      // Attempt client-side canvas snapshot for thumbnail
      try {
        const video = document.createElement("video");
        video.preload = "metadata";
        video.src = URL.createObjectURL(file);
        video.muted = true;
        video.playsInline = true;
        video.currentTime = 1;
        video.onloadeddata = () => {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth || 720;
          canvas.height = video.videoHeight || 1280;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

          canvas.toBlob(async (blob) => {
            if (blob && !formThumbnailUrl) {
              try {
                const posterFile = new File([blob], `thumb-${Date.now()}.jpg`, { type: "image/jpeg" });
                const posterData = new FormData();
                posterData.append("file", posterFile);
                posterData.append("folder", "reels-posters");
                const posterRes = await fetch("/api/upload", { method: "POST", body: posterData });
                const posterJson = await posterRes.json();
                if (posterJson.success && posterJson.publicUrl) {
                  setFormThumbnailUrl(posterJson.publicUrl);
                  return;
                }
              } catch (e) {
                console.warn("Poster auto-upload fallback to dataUrl", e);
              }
              const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
              setFormThumbnailUrl(dataUrl);
            }
          }, "image/jpeg", 0.85);
        };
      } catch (err) {
        console.warn("Could not auto-generate thumbnail:", err);
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "reels");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload video to Cloudflare R2");
      }

      setFormVideoUrl(data.publicUrl);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Video upload failed");
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingCover(true);
      setFormError("");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "reels-posters");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload cover image");
      }

      setFormThumbnailUrl(data.publicUrl);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Cover upload failed");
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleCreateReel = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const resolvedTitle = formTitle.trim() || `Reel #${reels.length + 1}`;
    const resolvedReelUrl = formReelUrl.trim() || "https://www.instagram.com/alsh_designer/";
    const resolvedThumbnail = formThumbnailUrl.trim() || "/images/logo.png";

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/admin/reels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: resolvedTitle,
          reelUrl: resolvedReelUrl,
          videoUrl: formVideoUrl.trim() || null,
          thumbnailUrl: resolvedThumbnail,
          caption: null,
          productId: null,
          orderIndex: Number(formOrderIndex) || 0,
          isActive: formIsActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create reel");
      }

      setReels((prev) => [data.reel, ...prev]);
      setIsModalOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (reel: ReelItem) => {
    const nextState = !reel.isActive;
    setReels((prev) =>
      prev.map((r) => (r.id === reel.id ? { ...r, isActive: nextState } : r))
    );

    try {
      const res = await fetch(`/api/admin/reels/${reel.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextState }),
      });
      if (!res.ok) {
        setReels((prev) =>
          prev.map((r) => (r.id === reel.id ? { ...r, isActive: !nextState } : r))
        );
      }
    } catch {
      setReels((prev) =>
        prev.map((r) => (r.id === reel.id ? { ...r, isActive: !nextState } : r))
      );
    }
  };

  const handleDeleteReel = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete the reel "${title}"?`)) return;

    setReels((prev) => prev.filter((r) => r.id !== id));

    try {
      const res = await fetch(`/api/admin/reels/${id}`, { method: "DELETE" });
      if (!res.ok) {
        alert("Failed to delete reel from server.");
        window.location.reload();
      }
    } catch {
      alert("Network error while deleting reel.");
      window.location.reload();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Top Banner / Actions Bar */}
      <div
        className="neu-card"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 24px",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div className="neu-icon-well" style={{ color: "var(--neu-gold)", width: "42px", height: "42px" }}>
            <Film size={20} strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)", letterSpacing: "0.2px" }}>
              Instagram &amp; Shoppable Reels ({reels.length})
            </div>
            <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
              Upload 60fps MP4 video reels or link directly from @alsh_designer for instant storefront playback
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="neu-btn neu-btn-gold"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 20px",
            fontSize: "13px",
            fontWeight: 700,
          }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>Add New Reel</span>
        </button>
      </div>

      {/* Empty State */}
      {reels.length === 0 && (
        <div
          className="neu-card"
          style={{
            padding: "64px 24px",
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
          }}
        >
          <div
            className="neu-inset"
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#d4af37",
            }}
          >
            <Video size={30} />
          </div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
            No Reels Cataloged Yet
          </h3>
          <p style={{ margin: 0, fontSize: "13px", color: "var(--neu-text-secondary)", maxWidth: "440px", lineHeight: "1.6" }}>
            Ready to exhibit high-definition video reels on your live boutique? Click below to upload your first MP4 video or Instagram reel link.
          </p>
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="neu-btn neu-btn-gold"
            style={{
              marginTop: "10px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 22px",
              fontSize: "13px",
              fontWeight: 700,
            }}
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Upload First Reel</span>
          </button>
        </div>
      )}

      {/* Grid of Reels (9:16 Vertical Cards) */}
      {reels.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >
          {reels.map((reel) => {
            return (
              <div
                key={reel.id}
                className="neu-card"
                style={{
                  padding: "12px",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  transition: "transform 0.2s ease, box-shadow 0.2s ease",
                }}
              >
                {/* Top 9:16 Poster Area */}
                <div
                  className="neu-inset"
                  style={{
                    position: "relative",
                    width: "100%",
                    aspectRatio: "9/14",
                    borderRadius: "10px",
                    overflow: "hidden",
                    cursor: "pointer",
                  }}
                  onClick={() => setPreviewReel(reel)}
                >
                  <Image
                    src={reel.thumbnailUrl || "/images/logo.png"}
                    alt={reel.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 240px"
                    style={{
                      objectFit: "cover",
                      transition: "transform 0.35s ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
                    onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1.0)")}
                  />

                  {/* Status Badge */}
                  <div
                    style={{
                      position: "absolute",
                      top: "10px",
                      left: "10px",
                      padding: "4px 10px",
                      borderRadius: "20px",
                      fontSize: "10px",
                      fontWeight: 700,
                      letterSpacing: "0.5px",
                      backgroundColor: reel.isActive
                        ? "rgba(22, 163, 74, 0.9)"
                        : "rgba(100, 116, 139, 0.85)",
                      color: "#ffffff",
                      backdropFilter: "blur(6px)",
                    }}
                  >
                    {reel.isActive ? "LIVE ON STORE" : "HIDDEN"}
                  </div>

                  {/* Video Badge (if direct MP4 available) */}
                  {reel.videoUrl && (
                    <div
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "42px",
                        padding: "4px 8px",
                        borderRadius: "6px",
                        fontSize: "9px",
                        fontWeight: 800,
                        backgroundColor: "rgba(212, 175, 55, 0.95)",
                        color: "#080b0f",
                        letterSpacing: "0.4px",
                      }}
                    >
                      HD MP4
                    </div>
                  )}

                  {/* Center Play Button Overlay */}
                  <div
                    className="neu-card"
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      width: "44px",
                      height: "44px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--neu-gold)",
                      border: "1px solid rgba(212, 175, 55, 0.5)",
                    }}
                  >
                    <Play size={18} fill="#d4af37" style={{ marginLeft: "2px" }} />
                  </div>

                  {/* Order Index Tag */}
                  <div
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      padding: "4px 8px",
                      borderRadius: "6px",
                      fontSize: "10px",
                      fontWeight: 700,
                      backgroundColor: "rgba(13, 17, 23, 0.8)",
                      color: "#d4af37",
                      border: "1px solid rgba(212, 175, 55, 0.3)",
                    }}
                  >
                    #{reel.orderIndex}
                  </div>
                </div>

                {/* Reel Info */}
                <div
                  style={{
                    paddingTop: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: "13px",
                      color: "var(--neu-text-primary)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={reel.title}
                  >
                    {reel.title}
                  </div>

                  {/* Instagram Link */}
                  <a
                    href={reel.reelUrl || "https://www.instagram.com/alsh_designer/"}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: "11px",
                      color: "var(--neu-gold)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      textDecoration: "none",
                    }}
                  >
                    <span>Instagram Reel</span>
                    <ExternalLink size={11} />
                  </a>

                  {/* Bottom Action Buttons */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      paddingTop: "10px",
                      borderTop: "1px solid var(--neu-border)",
                      marginTop: "auto",
                      gap: "8px",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleActive(reel)}
                      title={reel.isActive ? "Hide from Storefront" : "Show on Storefront"}
                      className="neu-btn"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "6px 10px",
                        fontSize: "11px",
                        fontWeight: 600,
                        color: reel.isActive ? "#22c55e" : "var(--neu-text-secondary)",
                      }}
                    >
                      {reel.isActive ? <Eye size={13} /> : <EyeOff size={13} />}
                      <span>{reel.isActive ? "Live" : "Hidden"}</span>
                    </button>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <a
                        href={reel.reelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Open Instagram Reel"
                        className="neu-btn"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "30px",
                          height: "30px",
                          color: "var(--neu-text-secondary)",
                          textDecoration: "none",
                        }}
                      >
                        <ExternalLink size={13} />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleDeleteReel(reel.id, reel.title)}
                        title="Delete Reel"
                        className="neu-btn"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "30px",
                          height: "30px",
                          color: "#f85149",
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add New Reel Modal */}
      {isModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
        >
          <div
            className="neu-card"
            style={{
              width: "100%",
              maxWidth: "600px",
              maxHeight: "90vh",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              backgroundColor: "var(--neu-modal-bg)",
              padding: 0,
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "20px 24px",
                borderBottom: "1px solid var(--neu-border)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <div className="neu-icon-well" style={{ color: "var(--neu-gold)", width: "34px", height: "34px" }}>
                  <Film size={17} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                    Add Instagram / Shoppable Reel
                  </h3>
                  <div style={{ fontSize: "11px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
                    Publish high-engagement video reels to your storefront
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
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

            {/* Modal Form */}
            <form onSubmit={handleCreateReel} style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "18px" }}>
              {formError && (
                <div
                  className="neu-inset"
                  style={{
                    padding: "12px 16px",
                    borderRadius: "10px",
                    color: "#f85149",
                    fontSize: "12px",
                    fontWeight: 600,
                    border: "1px solid rgba(248, 81, 73, 0.25)",
                  }}
                >
                  {formError}
                </div>
              )}

              {/* 1. Upload Video File (Dropzone Style) */}
              <div
                className="neu-inset"
                style={{
                  padding: "22px",
                  borderRadius: "12px",
                  textAlign: "center",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "12px" }}>
                  <div
                    className="neu-icon-well"
                    style={{
                      width: "48px",
                      height: "48px",
                      color: "#d4af37",
                    }}
                  >
                    <Video size={24} />
                  </div>

                  <div>
                    <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                      Upload Reel Video
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
                      Select MP4 or MOV video (Cover thumbnail is auto-generated!)
                    </div>
                  </div>

                  <label
                    className="neu-btn neu-btn-gold"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "10px 22px",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor: isUploadingVideo ? "not-allowed" : "pointer",
                    }}
                  >
                    {isUploadingVideo ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Uploading Video to Cloudflare R2...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud size={16} />
                        <span>Choose Video File</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm"
                      disabled={isUploadingVideo}
                      onChange={handleVideoUpload}
                      style={{ display: "none" }}
                    />
                  </label>

                  {formVideoUrl && (
                    <div style={{ fontSize: "12px", color: "#3fb950", display: "flex", alignItems: "center", gap: "5px", marginTop: "4px" }}>
                      <Check size={14} />
                      <span>Video Ready &amp; Uploaded!</span>
                    </div>
                  )}
                </div>

                <div style={{ marginTop: "16px" }}>
                  <input
                    type="url"
                    placeholder="Or paste direct video URL (e.g. https://.../reel.mp4)"
                    value={formVideoUrl}
                    onChange={(e) => setFormVideoUrl(e.target.value)}
                    className="neu-inset"
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      color: "var(--neu-text-primary)",
                      fontSize: "12px",
                      outline: "none",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>

              {/* 2. Instagram Reel URL */}
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "8px" }}>
                  Client&apos;s Instagram Reel URL (Optional, for &quot;Watch on Instagram&quot; button)
                </label>
                <input
                  type="url"
                  placeholder="https://www.instagram.com/reel/C8XYZ123/"
                  value={formReelUrl}
                  onChange={(e) => setFormReelUrl(e.target.value)}
                  className="neu-inset"
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    color: "var(--neu-text-primary)",
                    fontSize: "13px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Optional: Short Title / Label & Optional Custom Poster */}
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <input
                  type="text"
                  placeholder="Reel Name (Optional, e.g. Royal Groom)"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="neu-inset"
                  style={{
                    flex: 1,
                    padding: "12px 14px",
                    color: "var(--neu-text-primary)",
                    fontSize: "12px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />

                <label
                  className="neu-btn"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "11px 14px",
                    color: "var(--neu-text-primary)",
                    fontSize: "12px",
                    cursor: isUploadingCover ? "not-allowed" : "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  <ImageIcon size={14} />
                  <span>{isUploadingCover ? "Uploading..." : formThumbnailUrl ? "Poster Set ✓" : "Custom Poster"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploadingCover}
                    onChange={handleCoverUpload}
                    style={{ display: "none" }}
                  />
                </label>
              </div>

              {/* Submit Buttons */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                  marginTop: "8px",
                  paddingTop: "16px",
                  borderTop: "1px solid var(--neu-border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="neu-btn"
                  style={{
                    padding: "10px 18px",
                    color: "var(--neu-text-secondary)",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploadingVideo || isUploadingCover}
                  className="neu-btn neu-btn-gold"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "10px 24px",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: isSubmitting || isUploadingVideo ? "not-allowed" : "pointer",
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Saving Reel...</span>
                    </>
                  ) : (
                    <>
                      <Check size={15} strokeWidth={2.5} />
                      <span>Publish Reel</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reel Preview Modal */}
      {previewReel && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(7, 9, 13, 0.85)",
            backdropFilter: "blur(12px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            padding: "20px",
          }}
          onClick={() => setPreviewReel(null)}
        >
          <div
            className="neu-card"
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "380px",
              height: "640px",
              backgroundColor: "#000",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              padding: 0,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewReel(null)}
              className="neu-btn"
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                zIndex: 10,
                width: "34px",
                height: "34px",
                borderRadius: "50%",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={16} />
            </button>

            {previewReel.videoUrl ? (
              <video
                src={previewReel.videoUrl}
                autoPlay
                loop
                controls
                playsInline
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "24px",
                  textAlign: "center",
                  backgroundImage: `url(${previewReel.thumbnailUrl})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  position: "relative",
                }}
              >
                <div style={{ position: "absolute", inset: 0, backgroundColor: "rgba(0,0,0,0.7)" }} />
                <div style={{ position: "relative", zIndex: 2 }}>
                  <Play size={48} color="#d4af37" />
                  <h4 style={{ color: "#fff", marginTop: "12px" }}>{previewReel.title}</h4>
                  <a
                    href={previewReel.reelUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="neu-btn neu-btn-gold"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      marginTop: "16px",
                      padding: "9px 18px",
                      fontSize: "12px",
                      fontWeight: 700,
                      textDecoration: "none",
                    }}
                  >
                    <span>Watch on Instagram</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
