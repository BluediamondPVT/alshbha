"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  UploadCloud,
  Loader2,
  Check,
  Sparkles,
  AlertCircle,
  Eye,
  Image as ImageIcon,
  Save,
  CheckCircle2,
  X,
  ExternalLink,
} from "lucide-react";

export interface PopupSettings {
  id?: string;
  popupImage: string;
  popupTitle: string;
  popupSubtitle: string;
  popupActive: boolean;
}

interface AdminPopupManagerProps {
  initialSettings: PopupSettings;
}

export default function AdminPopupManager({ initialSettings }: AdminPopupManagerProps) {
  const [popupImage, setPopupImage] = useState(
    initialSettings.popupImage || "/images/item/banner-newleter.jpg"
  );
  const [popupTitle, setPopupTitle] = useState(initialSettings.popupTitle || "Don't miss out");
  const [popupSubtitle, setPopupSubtitle] = useState(
    initialSettings.popupSubtitle || "Be the first one to get the new product at early bird prices."
  );
  const [popupActive, setPopupActive] = useState(initialSettings.popupActive ?? true);

  const [manualUrl, setManualUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Handle Cloudflare R2 Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (JPEG, PNG, WEBP).");
      return;
    }

    try {
      setIsUploading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "popup");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image to Cloudflare R2");
      }

      setPopupImage(data.publicUrl);
      setSuccessMessage("Photo uploaded to Cloudflare R2! Don't forget to click Save.");
    } catch (err: unknown) {
      console.error("Upload error:", err);
      setErrorMessage(err instanceof Error ? err.message : "Failed to upload image.");
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  // Set Manual URL
  const handleApplyManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    setPopupImage(trimmed);
    setManualUrl("");
    setSuccessMessage("Image URL applied! Click Save to publish.");
  };

  // Save Settings
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await fetch("/api/admin/popup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          popupImage,
          popupTitle: popupTitle.trim(),
          popupSubtitle: popupSubtitle.trim(),
          popupActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save settings");
      }

      setSuccessMessage("VIP Popup settings successfully published to live website! 🎉");
    } catch (err: unknown) {
      console.error("Save error:", err);
      setErrorMessage(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* Notifications */}
      {successMessage && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 18px",
            borderRadius: "10px",
            backgroundColor: "rgba(34, 197, 94, 0.14)",
            border: "1px solid rgba(34, 197, 94, 0.35)",
            color: "#16a34a",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          <CheckCircle2 size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 18px",
            borderRadius: "10px",
            backgroundColor: "rgba(239, 68, 68, 0.15)",
            border: "1px solid rgba(239, 68, 68, 0.4)",
            color: "#f87171",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: "24px",
          alignItems: "start",
        }}
      >
        {/* ----------------------------------------------------------- */}
        {/* LEFT COLUMN: EDIT CONTROLS & R2 UPLOADER                   */}
        {/* ----------------------------------------------------------- */}
        <div
          className="neu-card"
          style={{
            padding: "26px",
            display: "flex",
            flexDirection: "column",
            gap: "22px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "var(--neu-text-primary)", letterSpacing: "-0.2px" }}>
                VIP Popup Configuration
              </h3>
              <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                Update the banner imagery, headline narrative, and live visibility
              </p>
            </div>

            {/* Active / Inactive Toggle Pill */}
            <button
              type="button"
              onClick={() => setPopupActive(!popupActive)}
              className="neu-btn"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "7px",
                padding: "7px 14px",
                borderRadius: "20px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                color: popupActive ? "#16a34a" : "#d97706",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: popupActive ? "#16a34a" : "#d97706",
                }}
              />
              <span>{popupActive ? "Popup Active" : "Popup Disabled"}</span>
            </button>
          </div>

          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* 1. CLOUDFLARE R2 IMAGE UPLOADER */}
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Banner Imagery (Cloudflare R2) <span style={{ color: "var(--neu-gold)" }}>*</span>
              </label>

              {/* Upload Dropzone */}
              <div
                className="neu-inset"
                style={{
                  border: "1.5px dashed var(--neu-gold)",
                  borderRadius: "10px",
                  padding: "24px 16px",
                  textAlign: "center",
                  cursor: "pointer",
                  position: "relative",
                }}
              >
                <input
                  type="file"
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
                      <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--neu-gold)" }}>
                        Uploading new banner to Cloudflare R2...
                      </span>
                    </>
                  ) : (
                    <>
                      <div
                        className="neu-icon-well"
                        style={{
                          width: "44px",
                          height: "44px",
                          borderRadius: "10px",
                          color: "var(--neu-gold)",
                        }}
                      >
                        <UploadCloud size={22} />
                      </div>
                      <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                        Click to upload new banner photo
                      </span>
                      <span style={{ fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                        High-resolution 600×380 (JPEG, PNG, WEBP)
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Manual URL input */}
              <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                <input
                  type="text"
                  placeholder="Or paste an image URL directly..."
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  className="neu-inset"
                  style={{
                    flex: 1,
                    padding: "10px 14px",
                    fontSize: "13px",
                    outline: "none",
                    borderRadius: "8px",
                  }}
                />
                <button
                  type="button"
                  onClick={handleApplyManualUrl}
                  className="neu-btn"
                  style={{
                    padding: "10px 16px",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Set URL
                </button>
              </div>
            </div>

            {/* 2. Headline Title */}
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Headline Title
              </label>
              <input
                type="text"
                required
                value={popupTitle}
                onChange={(e) => setPopupTitle(e.target.value)}
                placeholder="e.g. Don't miss out"
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  fontSize: "14px",
                  outline: "none",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* 3. Subtitle Narrative */}
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                Descriptive Subtitle
              </label>
              <textarea
                rows={2}
                required
                value={popupSubtitle}
                onChange={(e) => setPopupSubtitle(e.target.value)}
                placeholder="e.g. Be the first one to get the new product at early bird prices."
                className="neu-inset"
                style={{
                  width: "100%",
                  padding: "11px 14px",
                  fontSize: "13px",
                  outline: "none",
                  resize: "vertical",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {/* 4. Active Checkbox */}
            <div
              className="neu-inset"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "12px 14px",
                borderRadius: "8px",
              }}
            >
              <input
                type="checkbox"
                id="popupActiveToggle"
                checked={popupActive}
                onChange={(e) => setPopupActive(e.target.checked)}
                style={{ accentColor: "var(--neu-gold)", width: "16px", height: "16px", cursor: "pointer" }}
              />
              <label htmlFor="popupActiveToggle" style={{ fontSize: "13px", fontWeight: 600, color: "var(--neu-text-primary)", cursor: "pointer" }}>
                Show this royal popup to first-time website visitors
              </label>
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="neu-btn-gold"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "10px",
                padding: "14px 28px",
                borderRadius: "12px",
                fontSize: "14px",
                fontWeight: 800,
                cursor: isSaving || isUploading ? "not-allowed" : "pointer",
              }}
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Publishing Changes...</span>
                </>
              ) : (
                <>
                  <Save size={18} />
                  <span>Save &amp; Publish Live</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* ----------------------------------------------------------- */}
        {/* RIGHT COLUMN: REAL-TIME INTERACTIVE PREVIEW                */}
        {/* ----------------------------------------------------------- */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--neu-gold)", fontSize: "13px", fontWeight: 700 }}>
              <Eye size={16} />
              <span>Live Storefront Preview</span>
            </div>
            <span style={{ fontSize: "11px", color: "var(--neu-text-secondary)" }}>Updates dynamically as you edit</span>
          </div>

          {/* Modal Preview Card */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
              border: popupActive ? "2px solid var(--neu-gold)" : "1px solid var(--neu-border)",
              position: "relative",
            }}
          >
            {/* Top Banner Image */}
            <div style={{ position: "relative", width: "100%", maxHeight: "280px", overflow: "hidden", backgroundColor: "#f5f5f5" }}>
              <Image
                src={popupImage || "/images/item/banner-newleter.jpg"}
                alt="Popup Banner Preview"
                width={420}
                height={280}
                unoptimized={Boolean(popupImage && (popupImage.startsWith("blob:") || popupImage.startsWith("data:")))}
                style={{ width: "100%", height: "auto", display: "block", maxHeight: "280px", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  top: "12px",
                  right: "12px",
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  backgroundColor: "#ffffff",
                  color: "#171513",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
              >
                <X size={14} />
              </div>
            </div>

            {/* Bottom Content */}
            <div style={{ padding: "28px 30px 20px", textAlign: "center" }}>
              <h4
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "24px",
                  fontWeight: 600,
                  color: "#111111",
                  margin: "0 0 10px 0",
                  letterSpacing: "-0.2px",
                }}
              >
                {popupTitle || "Don't miss out"}
              </h4>
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "13px",
                  color: "#363636",
                  lineHeight: "1.5",
                  margin: "0 auto 20px",
                  maxWidth: "380px",
                }}
              >
                {popupSubtitle || "Be the first one to get the new product at early bird prices."}
              </p>

              {/* Sample Phone Number Box */}
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: "4px",
                    border: "1px solid #e5e5e5",
                    backgroundColor: "#fafafa",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "10px 12px",
                      backgroundColor: "#f3f4f6",
                      borderRight: "1px solid #e5e5e5",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: "#363636",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="text"
                    readOnly
                    placeholder="WhatsApp / Mobile Number *"
                    style={{
                      border: "none",
                      padding: "10px 12px",
                      fontSize: "13px",
                      width: "100%",
                      backgroundColor: "transparent",
                      color: "#363636",
                      outline: "none",
                    }}
                  />
                </div>
                <button
                  type="button"
                  style={{
                    backgroundColor: "#171513",
                    color: "#ffffff",
                    border: "none",
                    padding: "12px",
                    fontSize: "12px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                    borderRadius: "4px",
                    textTransform: "uppercase",
                    cursor: "default",
                  }}
                >
                  Keep me updated
                </button>
              </div>

              <div style={{ marginTop: "14px" }}>
                <span style={{ fontSize: "12px", textDecoration: "underline", color: "#363636" }}>
                  Not interested
                </span>
              </div>
            </div>

            {/* Status Strip */}
            <div
              style={{
                padding: "8px 14px",
                backgroundColor: popupActive ? "rgba(34, 197, 94, 0.1)" : "rgba(245, 158, 11, 0.1)",
                borderTop: "1px solid rgba(0, 0, 0, 0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "11px",
                fontWeight: 600,
                color: popupActive ? "#16a34a" : "#d97706",
              }}
            >
              <span>{popupActive ? "✓ Visible on Homepage (1.8s delay)" : "⚠ Currently Hidden on Storefront"}</span>
              <span style={{ fontFamily: "monospace", fontSize: "10px", color: "#363636" }}>
                /images/item/...
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
