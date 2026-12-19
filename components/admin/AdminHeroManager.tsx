"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import {
  DEFAULT_HERO_CONFIG,
  type HeroConfig,
  type HeroZoomPoint,
} from "@/lib/heroConfig";
import { uploadImageWithAutoCompression } from "@/lib/imageCompression";
import {
  Crosshair,
  UploadCloud,
  Loader2,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  Eye,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Move,
} from "lucide-react";

interface AdminHeroManagerProps {
  initialConfig: HeroConfig;
}

export default function AdminHeroManager({ initialConfig }: AdminHeroManagerProps) {
  const [config, setConfig] = useState<HeroConfig>(initialConfig);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [clickMode, setClickMode] = useState<"move" | "add">("move");
  const [previewZoom, setPreviewZoom] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [uploadingTarget, setUploadingTarget] = useState<"bg" | "garment" | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const selectedPoint: HeroZoomPoint | undefined = config.points[selectedIdx] || config.points[0];

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (previewZoom) return;
    const el = stageRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const rawX = ((e.clientX - rect.left) / rect.width) * 100;
    const rawY = ((e.clientY - rect.top) / rect.height) * 100;
    const x = Math.round(Math.min(95, Math.max(5, rawX)) * 10) / 10;
    const y = Math.round(Math.min(95, Math.max(5, rawY)) * 10) / 10;

    if (clickMode === "add" && config.points.length < 4) {
      const nextNum = config.points.length + 1;
      const newPoint: HeroZoomPoint = {
        id: `point-${Date.now()}`,
        x,
        y,
        zoom: 2.75,
        tag: `DETAIL 0${nextNum}`,
        title: `Embroidery Point ${nextNum}`,
        desc: "Handcrafted royal zardozi & bullion motif detail.",
        bannerTag: `DETAIL POINT 0${nextNum}`,
        bannerDesc: "Handcrafted Atelier Detailing",
      };
      const updatedPoints = [...config.points, newPoint];
      setConfig((prev) => ({ ...prev, points: updatedPoints }));
      setSelectedIdx(updatedPoints.length - 1);
      setClickMode("move");
      return;
    }

    // Move currently selected point
    if (selectedPoint) {
      setConfig((prev) => ({
        ...prev,
        points: prev.points.map((pt, idx) =>
          idx === selectedIdx ? { ...pt, x, y } : pt
        ),
      }));
    }
  };

  const updateSelectedPoint = (patch: Partial<HeroZoomPoint>) => {
    setConfig((prev) => ({
      ...prev,
      points: prev.points.map((pt, idx) =>
        idx === selectedIdx ? { ...pt, ...patch } : pt
      ),
    }));
  };

  const handleDeletePoint = (idxToDelete: number) => {
    if (config.points.length <= 1) return;
    const nextPoints = config.points.filter((_, i) => i !== idxToDelete);
    setConfig((prev) => ({ ...prev, points: nextPoints }));
    setSelectedIdx(Math.max(0, Math.min(selectedIdx, nextPoints.length - 1)));
  };

  const handleMovePointOrder = (dir: -1 | 1) => {
    const targetIdx = selectedIdx + dir;
    if (targetIdx < 0 || targetIdx >= config.points.length) return;
    const nextPoints = [...config.points];
    const [moved] = nextPoints.splice(selectedIdx, 1);
    nextPoints.splice(targetIdx, 0, moved);
    setConfig((prev) => ({ ...prev, points: nextPoints }));
    setSelectedIdx(targetIdx);
  };

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "bg" | "garment"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingTarget(target);
      setFeedback(null);
      const uploaded = await uploadImageWithAutoCompression(file, "hero");
      setConfig((prev) => ({
        ...prev,
        [target === "bg" ? "backgroundImage" : "garmentImage"]: uploaded.url,
      }));
      setFeedback({
        type: "success",
        text: `${target === "bg" ? "Background" : "Garment cutout"} uploaded to Cloudflare R2! Click Save & Publish to go live.`,
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Image upload failed",
      });
    } finally {
      setUploadingTarget(null);
      e.target.value = "";
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setFeedback(null);
      const res = await fetch("/api/admin/hero", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ heroConfig: config }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save hero configuration");
      }
      setConfig(data.heroConfig);
      setFeedback({
        type: "success",
        text: "Hero Showcase published to live homepage!",
      });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to save",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_HERO_CONFIG);
    setSelectedIdx(0);
    setPreviewZoom(false);
    setFeedback({
      type: "success",
      text: "Reset to default showcase configuration. Click Save & Publish to apply.",
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top Action Bar */}
      <div
        className="neu-card"
        style={{
          padding: "16px 20px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div>
          <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
            Interactive Garment Point Picker &amp; Hero Studio
          </div>
          <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)" }}>
            Upload any coat/sherwani cutout and click directly on the embroidery to set scroll zoom targets.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleReset}
            className="neu-btn"
            style={{
              padding: "9px 14px",
              fontSize: "12px",
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <RotateCcw size={14} />
            Reset Default
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="neu-btn-gold"
            style={{
              padding: "10px 18px",
              fontSize: "13px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              opacity: isSaving ? 0.7 : 1,
            }}
          >
            {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {isSaving ? "Publishing..." : "Save & Publish Live"}
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className="neu-card"
          style={{
            padding: "12px 16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            borderColor: feedback.type === "success" ? "rgba(34,197,94,0.4)" : "rgba(239,68,68,0.4)",
            color: feedback.type === "success" ? "#22c55e" : "#ef4444",
            fontSize: "13px",
            fontWeight: 600,
          }}
        >
          {feedback.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Main 2-Column Studio Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
          gap: "20px",
          alignItems: "start",
        }}
      >
        {/* LEFT: Instagram-Style Interactive Point Picker Canvas */}
        <div className="neu-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Crosshair size={16} color="#d4af37" />
              <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
                Click Garment to Tag Points ({config.points.length}/4)
              </span>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => {
                  setPreviewZoom(false);
                  setClickMode("move");
                }}
                className={clickMode === "move" && !previewZoom ? "neu-btn-gold" : "neu-btn"}
                style={{
                  padding: "6px 11px",
                  fontSize: "11px",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                <Move size={12} />
                Move Pin #{selectedIdx + 1}
              </button>

              {config.points.length < 4 && (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewZoom(false);
                    setClickMode("add");
                  }}
                  className={clickMode === "add" && !previewZoom ? "neu-btn-gold" : "neu-btn"}
                  style={{
                    padding: "6px 11px",
                    fontSize: "11px",
                    fontWeight: 700,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <Plus size={12} />
                  Add New Point
                </button>
              )}

              <button
                type="button"
                onClick={() => setPreviewZoom((v) => !v)}
                className={previewZoom ? "neu-btn-gold" : "neu-btn"}
                style={{
                  padding: "6px 11px",
                  fontSize: "11px",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                <Eye size={12} />
                {previewZoom ? "Exit Zoom Preview" : "Preview Zoom"}
              </button>
            </div>
          </div>

          <div
            style={{
              fontSize: "12px",
              color: "var(--neu-text-secondary)",
              padding: "8px 12px",
              borderRadius: "8px",
              background: "var(--neu-inset-bg)",
            }}
          >
            {previewZoom && selectedPoint
              ? `Zoom Preview Active: Point 0${selectedIdx + 1} (${selectedPoint.x}%, ${selectedPoint.y}%) at ${selectedPoint.zoom}x`
              : clickMode === "add"
                ? "Click anywhere on the garment below to drop a new zoom point."
                : `Click anywhere on the garment below to move Point 0${selectedIdx + 1}, or click another pin to select it.`}
          </div>

          {/* Interactive Garment Stage */}
          <div
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "4 / 5",
              borderRadius: "14px",
              overflow: "hidden",
              border: "1px solid rgba(212, 175, 55, 0.35)",
              backgroundColor: "#f5f1ea",
            }}
          >
            {/* Background Image */}
            <Image
              src={config.backgroundImage || DEFAULT_HERO_CONFIG.backgroundImage}
              alt="Hero Background"
              fill
              sizes="(max-width: 768px) 100vw, 500px"
              unoptimized={config.backgroundImage.startsWith("blob:") || config.backgroundImage.startsWith("data:")}
              style={{ objectFit: "cover", opacity: 0.45 }}
            />

            {/* Garment Image Wrapper (Click Target) */}
            <div
              ref={stageRef}
              onClick={handleStageClick}
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                cursor: previewZoom ? "default" : "crosshair",
                transformOrigin: selectedPoint
                  ? `${selectedPoint.x}% ${selectedPoint.y}%`
                  : "50% 50%",
                transform:
                  previewZoom && selectedPoint
                    ? `scale(${selectedPoint.zoom})`
                    : "scale(1)",
                transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <Image
                src={config.garmentImage || DEFAULT_HERO_CONFIG.garmentImage}
                alt="Garment Cutout"
                fill
                sizes="(max-width: 768px) 100vw, 500px"
                unoptimized={config.garmentImage.startsWith("blob:") || config.garmentImage.startsWith("data:")}
                style={{ objectFit: "contain", pointerEvents: "none" }}
              />

              {/* Numbered Pins */}
              {!previewZoom &&
                config.points.map((pt, idx) => {
                  const isActive = idx === selectedIdx;
                  return (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={(ev) => {
                        ev.stopPropagation();
                        setSelectedIdx(idx);
                        setClickMode("move");
                      }}
                      title={`${pt.title} (${pt.x}%, ${pt.y}%)`}
                      style={{
                        position: "absolute",
                        left: `${pt.x}%`,
                        top: `${pt.y}%`,
                        transform: "translate(-50%, -50%)",
                        width: isActive ? "34px" : "28px",
                        height: isActive ? "34px" : "28px",
                        borderRadius: "50%",
                        border: isActive ? "2.5px solid #ffffff" : "2px solid #d4af37",
                        background: isActive ? "#d4af37" : "rgba(18, 16, 14, 0.88)",
                        color: isActive ? "#12151b" : "#d4af37",
                        fontSize: "11px",
                        fontWeight: 800,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: isActive
                          ? "0 0 0 5px rgba(212, 175, 55, 0.32), 0 6px 16px rgba(0,0,0,0.45)"
                          : "0 4px 10px rgba(0,0,0,0.4)",
                        cursor: "pointer",
                        zIndex: isActive ? 20 : 10,
                        transition: "all 0.2s ease",
                      }}
                    >
                      0{idx + 1}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* RIGHT: Point Inspector + Media Uploaders + Copy */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Selected Point Editor */}
          {selectedPoint && (
            <div className="neu-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {config.points.map((pt, idx) => (
                    <button
                      key={pt.id}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={idx === selectedIdx ? "neu-btn-gold" : "neu-btn"}
                      style={{ padding: "6px 12px", fontSize: "12px", fontWeight: 700 }}
                    >
                      Point 0{idx + 1}
                    </button>
                  ))}
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    onClick={() => handleMovePointOrder(-1)}
                    disabled={selectedIdx === 0}
                    className="neu-btn"
                    style={{ padding: "6px 8px", opacity: selectedIdx === 0 ? 0.4 : 1 }}
                    title="Move Earlier"
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMovePointOrder(1)}
                    disabled={selectedIdx === config.points.length - 1}
                    className="neu-btn"
                    style={{ padding: "6px 8px", opacity: selectedIdx === config.points.length - 1 ? 0.4 : 1 }}
                    title="Move Later"
                  >
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePoint(selectedIdx)}
                    disabled={config.points.length <= 1}
                    className="neu-btn"
                    style={{
                      padding: "6px 8px",
                      color: "#ef4444",
                      opacity: config.points.length <= 1 ? 0.4 : 1,
                    }}
                    title="Delete Point"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                  alignItems: "center",
                }}
              >
                <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)" }}>
                  Coordinates:{" "}
                  <strong style={{ color: "#d4af37" }}>
                    X: {selectedPoint.x}% &bull; Y: {selectedPoint.y}%
                  </strong>
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                    Zoom Level: {selectedPoint.zoom.toFixed(2)}x
                  </label>
                  <input
                    type="range"
                    min={1.6}
                    max={3.5}
                    step={0.05}
                    value={selectedPoint.zoom}
                    onChange={(e) => updateSelectedPoint({ zoom: parseFloat(e.target.value) })}
                    style={{ width: "100%", accentColor: "#d4af37" }}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                    Tooltip Tag
                  </label>
                  <input
                    type="text"
                    className="neu-inset"
                    value={selectedPoint.tag}
                    onChange={(e) => updateSelectedPoint({ tag: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", fontSize: "13px" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                    Top Pill Tag
                  </label>
                  <input
                    type="text"
                    className="neu-inset"
                    value={selectedPoint.bannerTag}
                    onChange={(e) => updateSelectedPoint({ bannerTag: e.target.value })}
                    style={{ width: "100%", padding: "8px 10px", fontSize: "13px" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Point Title
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={selectedPoint.title}
                  onChange={(e) => updateSelectedPoint({ title: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "13px" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Point Description
                </label>
                <textarea
                  rows={2}
                  className="neu-inset"
                  value={selectedPoint.desc}
                  onChange={(e) => updateSelectedPoint({ desc: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "13px" }}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Top Pill Subtitle
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={selectedPoint.bannerDesc}
                  onChange={(e) => updateSelectedPoint({ bannerDesc: e.target.value })}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "13px" }}
                />
              </div>
            </div>
          )}

          {/* Media Uploaders Card */}
          <div className="neu-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
              Hero Media Assets (Cloudflare R2)
            </div>

            {/* Garment Cutout */}
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "6px" }}>
                Front Garment Cutout (Transparent PNG/WebP recommended)
              </label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.garmentImage}
                  onChange={(e) => setConfig((prev) => ({ ...prev, garmentImage: e.target.value }))}
                  style={{ flex: 1, padding: "8px 10px", fontSize: "12px" }}
                />
                <label
                  className="neu-btn"
                  style={{
                    padding: "8px 12px",
                    fontSize: "12px",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    cursor: "pointer",
                  }}
                >
                  {uploadingTarget === "garment" ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => handleUploadImage(e, "garment")}
                  />
                </label>
              </div>
            </div>

            {/* Background Image */}
            <div>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "var(--neu-text-secondary)", marginBottom: "6px" }}>
                Atelier Background Image
              </label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.backgroundImage}
                  onChange={(e) => setConfig((prev) => ({ ...prev, backgroundImage: e.target.value }))}
                  style={{ flex: 1, padding: "8px 10px", fontSize: "12px" }}
                />
                <label
                  className="neu-btn"
                  style={{
                    padding: "8px 12px",
                    fontSize: "12px",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    cursor: "pointer",
                  }}
                >
                  {uploadingTarget === "bg" ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />}
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(e) => handleUploadImage(e, "bg")}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Hero Copy & CTA Card */}
          <div className="neu-card" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-primary)" }}>
              Hero Headlines &amp; CTAs
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Eyebrow
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.eyebrow}
                  onChange={(e) => setConfig((prev) => ({ ...prev, eyebrow: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "12px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Overview Step Title
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.overviewTitle}
                  onChange={(e) => setConfig((prev) => ({ ...prev, overviewTitle: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "12px" }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Main Title
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.titleLine1}
                  onChange={(e) => setConfig((prev) => ({ ...prev, titleLine1: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "12px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Italic Gold Title
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.titleItalic}
                  onChange={(e) => setConfig((prev) => ({ ...prev, titleItalic: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "12px" }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                Hero Description
              </label>
              <textarea
                rows={2}
                className="neu-inset"
                value={config.description}
                onChange={(e) => setConfig((prev) => ({ ...prev, description: e.target.value }))}
                style={{ width: "100%", padding: "8px 10px", fontSize: "12px" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Primary CTA Label
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.primaryCtaLabel}
                  onChange={(e) => setConfig((prev) => ({ ...prev, primaryCtaLabel: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "12px" }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 700, color: "var(--neu-text-secondary)", marginBottom: "4px" }}>
                  Secondary CTA Link
                </label>
                <input
                  type="text"
                  className="neu-inset"
                  value={config.secondaryCtaHref}
                  onChange={(e) => setConfig((prev) => ({ ...prev, secondaryCtaHref: e.target.value }))}
                  style={{ width: "100%", padding: "8px 10px", fontSize: "12px" }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
