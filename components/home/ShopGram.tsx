"use client";

import React, { useState, useEffect, useRef, useMemo, useId } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Film,
} from "lucide-react";

export interface ReelItem {
  id: string;
  title: string;
  reelUrl: string;
  videoUrl?: string | null;
  thumbnailUrl: string;
  caption?: string | null;
  productId?: string | null;
  orderIndex?: number;
}

interface ShopGramProps {
  initialReels?: ReelItem[];
}

interface CurvedReelCardProps {
  reel: ReelItem;
  instanceKey: string;
  isFocused: boolean;
  onFocusToggle: (instanceKey: string) => void;
  isMuted: boolean;
  onToggleMute: (e: React.MouseEvent) => void;
  sectionInView: boolean;
  wasDraggedRef: React.MutableRefObject<boolean>;
}

function CurvedReelCard({
  reel,
  instanceKey,
  isFocused,
  onFocusToggle,
  isMuted,
  onToggleMute,
  sectionInView,
  wasDraggedRef,
}: CurvedReelCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(Boolean(reel.videoUrl));
  const [progress, setProgress] = useState(0);

  // Play ambient muted motion when section is visible; pause when off-screen
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    if (!sectionInView) {
      if (!vid.paused) vid.pause();
      return;
    }

    if (isPlaying && vid.paused) {
      vid.play().catch(() => {
        // Ignore browser autoplay interruptions
      });
    } else if (!isPlaying && !vid.paused) {
      vid.pause();
    }
  }, [sectionInView, isPlaying]);

  // Sync mute state cleanly: only the focused reel can emit audio if unmuted, others stay muted
  const effectiveMuted = !isFocused || isMuted;

  const handleCardClick = () => {
    if (wasDraggedRef.current) return;

    const vid = videoRef.current;
    if (!vid) {
      if (reel.reelUrl) window.open(reel.reelUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (isFocused && isPlaying) {
      // Second click on active card pauses playback
      vid.pause();
      setIsPlaying(false);
    } else {
      onFocusToggle(instanceKey);
      setIsPlaying(true);
      vid.play().catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    setProgress((vid.currentTime / vid.duration) * 100);
  };

  return (
    <div
      className="alsh-curved-slide"
      onClick={handleCardClick}
      style={{
        position: "relative",
        height: "100%",
        flexShrink: 0,
        overflow: "hidden",
        cursor: "pointer",
        backgroundColor: "#0c0f14",
        userSelect: "none",
      }}
    >
      {/* Video or Poster Image */}
      {reel.videoUrl ? (
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.thumbnailUrl}
          autoPlay
          playsInline
          loop
          muted={effectiveMuted}
          preload={sectionInView ? "metadata" : "none"}
          onTimeUpdate={handleTimeUpdate}
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            pointerEvents: "none",
          }}
        />
      ) : (
        <Image
          src={reel.thumbnailUrl}
          alt={reel.title || "Instagram Reel"}
          fill
          sizes="(max-width: 768px) 60vw, 25vw"
          draggable={false}
          style={{
            objectFit: "cover",
            display: "block",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Subtle Couture Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 35%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.68) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Focused Highlight Border */}
      {isFocused && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            border: "2px solid rgba(212, 175, 55, 0.85)",
            pointerEvents: "none",
            zIndex: 4,
          }}
        />
      )}

      {/* Top Controls (Placed at top: 54px so the concave curve never clips them) */}
      <div
        className="alsh-curved-top-bar"
        style={{
          position: "absolute",
          left: "14px",
          right: "14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 5,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "5px 10px",
            borderRadius: "20px",
            backgroundColor: "rgba(0, 0, 0, 0.58)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            fontSize: "11px",
            fontWeight: 700,
            color: "#ffffff",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="#e1306c">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
          <span>Reel</span>
        </div>

        {reel.videoUrl && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            {isFocused && isPlaying && !effectiveMuted && (
              <div style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "14px", padding: "0 3px" }}>
                <span style={{ width: "2.5px", backgroundColor: "#d4af37", borderRadius: "2px", animation: "alshEq1 0.75s ease-in-out infinite" }} />
                <span style={{ width: "2.5px", backgroundColor: "#d4af37", borderRadius: "2px", animation: "alshEq2 0.65s ease-in-out infinite" }} />
                <span style={{ width: "2.5px", backgroundColor: "#d4af37", borderRadius: "2px", animation: "alshEq3 0.85s ease-in-out infinite" }} />
              </div>
            )}

            <button
              type="button"
              onClick={(e) => {
                if (!isFocused) onFocusToggle(instanceKey);
                onToggleMute(e);
              }}
              aria-label={effectiveMuted ? "Unmute" : "Mute"}
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                backgroundColor: "rgba(0, 0, 0, 0.58)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(255, 255, 255, 0.22)",
                color: effectiveMuted ? "#ffffff" : "#d4af37",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              {effectiveMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>
        )}
      </div>

      {/* Subtle Center Play/Pause Affordance */}
      {(!isPlaying || !reel.videoUrl) && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            backgroundColor: "rgba(13, 17, 23, 0.6)",
            backdropFilter: "blur(8px)",
            border: "1.5px solid #d4af37",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#d4af37",
            zIndex: 4,
            pointerEvents: "none",
          }}
        >
          <Play size={22} fill="#d4af37" style={{ marginLeft: "2px" }} />
        </div>
      )}

      {/* Bottom Safe-Zone Pill + Title (Positioned safely inside concave curve) */}
      <div
        className="alsh-curved-bottom-bar"
        style={{
          position: "absolute",
          left: "14px",
          right: "14px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          zIndex: 5,
        }}
      >
        {isFocused && reel.videoUrl && (
          <div style={{ width: "80%", height: "2px", backgroundColor: "rgba(255,255,255,0.22)", borderRadius: "2px", overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", backgroundColor: "#d4af37", transition: "width 0.1s linear" }} />
          </div>
        )}

        <a
          href={reel.reelUrl || "https://www.instagram.com/alsh_designer/"}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            padding: "6px 14px",
            borderRadius: "20px",
            backgroundColor: "rgba(0, 0, 0, 0.72)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(212, 175, 55, 0.45)",
            color: "#ffffff",
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "0.2px",
            textDecoration: "none",
            transition: "all 0.2s ease",
          }}
        >
          <span>Watch on Instagram</span>
          <ExternalLink size={11} />
        </a>
      </div>
    </div>
  );
}

export default function ShopGram({ initialReels }: ShopGramProps) {
  const clipId = useId().replace(/:/g, "");
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [reels, setReels] = useState<ReelItem[]>(initialReels || []);
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [sectionInView, setSectionInView] = useState(false);
  const [isAutoPaused, setIsAutoPaused] = useState(false);

  // Smooth infinite marquee physics refs (kept outside React render cycle)
  const offsetRef = useRef(0);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartOffsetRef = useRef(0);
  const wasDraggedRef = useRef(false);
  const nudgeTargetRef = useRef(0);

  // Fetch fallback if SSR didn't provide reels
  useEffect(() => {
    if (!initialReels || initialReels.length === 0) {
      fetch("/api/reels")
        .then((res) => res.json())
        .then((data) => {
          if (data?.success && data?.reels) {
            setReels(data.reels);
          }
        })
        .catch((err) => console.error("Error loading reels:", err));
    }
  }, [initialReels]);

  // Track section visibility so videos & rAF pause when scrolled away
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      queueMicrotask(() => setSectionInView(true));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setSectionInView(entry.isIntersecting);
        });
      },
      { rootMargin: "160px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Tile reels seamlessly so even 1–3 reels fill the full curved showcase cleanly
  const loopReels = useMemo(() => {
    if (reels.length === 0) return [];
    const base: Array<{ reel: ReelItem; key: string }> = [];
    const minCardsPerHalf = 6;
    const repeats = Math.max(1, Math.ceil(minCardsPerHalf / reels.length));

    for (let r = 0; r < repeats; r++) {
      for (let i = 0; i < reels.length; i++) {
        base.push({
          reel: reels[i],
          key: `h1-${r}-${reels[i].id}`,
        });
      }
    }

    const duplicated = [
      ...base,
      ...base.map((item, idx) => ({
        reel: item.reel,
        key: `h2-${idx}-${item.reel.id}`,
      })),
    ];

    return duplicated;
  }, [reels]);

  // Smooth GPU-accelerated continuous glide loop
  useEffect(() => {
    if (!sectionInView || loopReels.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const track = trackRef.current;
      if (track) {
        const halfWidth = track.scrollWidth / 2;

        if (halfWidth > 0) {
          // Apply smooth arrow nudge easing
          if (Math.abs(nudgeTargetRef.current) > 0.25) {
            const delta = nudgeTargetRef.current * Math.min(1, dt * 10);
            offsetRef.current += delta;
            nudgeTargetRef.current -= delta;
          }

          // Continuous glide when not hovered, dragging, paused, or listening to a focused reel
          if (!isHoveredRef.current && !isDraggingRef.current && !isAutoPaused && !focusedKey) {
            offsetRef.current += 44 * dt; // silky ~44px/sec glide
          }

          // Wrap seamlessly across midpoint
          if (offsetRef.current >= halfWidth) {
            offsetRef.current -= halfWidth;
          } else if (offsetRef.current < 0) {
            offsetRef.current += halfWidth;
          }

          track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [sectionInView, loopReels.length, isAutoPaused, focusedKey]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Allow normal clicks on links/buttons without starting drag
    const target = e.target as HTMLElement;
    if (target.closest("a") || target.closest("button")) return;

    isDraggingRef.current = true;
    wasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    nudgeTargetRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      wasDraggedRef.current = true;
    }
    offsetRef.current = dragStartOffsetRef.current - dx;
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (wasDraggedRef.current) {
      setTimeout(() => {
        wasDraggedRef.current = false;
      }, 60);
    }
  };

  const nudgeCarousel = (direction: -1 | 1) => {
    nudgeTargetRef.current += direction * 340;
  };

  const handleFocusToggle = (key: string) => {
    setFocusedKey((prev) => (prev === key ? null : key));
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMuted((prev) => !prev);
  };

  return (
    <section
      ref={sectionRef}
      className="flat-spacing-7 pt-4"
      style={{
        background: "radial-gradient(ellipse at top, #faf7f2 0%, #f6f0e6 55%, #ede3d2 100%)",
        padding: "72px 0 68px",
        borderTop: "1px solid rgba(212, 175, 55, 0.2)",
        borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`
        @keyframes alshEq1 {
          0%, 100% { height: 4px; }
          50% { height: 14px; }
        }
        @keyframes alshEq2 {
          0%, 100% { height: 14px; }
          50% { height: 6px; }
        }
        @keyframes alshEq3 {
          0%, 100% { height: 8px; }
          50% { height: 15px; }
        }

        .alsh-curved-viewport {
          width: 100%;
          height: 510px;
          position: relative;
          overflow: hidden;
          touch-action: pan-y;
          cursor: grab;
        }
        .alsh-curved-viewport:active {
          cursor: grabbing;
        }
        .alsh-curved-track {
          display: flex;
          align-items: stretch;
          gap: 22px;
          height: 100%;
          width: max-content;
          will-change: transform;
        }
        .alsh-curved-slide {
          width: 24vw;
          min-width: 245px;
          max-width: 340px;
        }
        .alsh-curved-top-bar {
          top: 54px;
        }
        .alsh-curved-bottom-bar {
          bottom: 54px;
        }

        @media (max-width: 1024px) {
          .alsh-curved-viewport {
            height: 440px;
          }
          .alsh-curved-slide {
            width: 34vw;
            min-width: 220px;
          }
          .alsh-curved-top-bar {
            top: 46px;
          }
          .alsh-curved-bottom-bar {
            bottom: 46px;
          }
        }

        @media (max-width: 640px) {
          .alsh-curved-viewport {
            height: 390px;
          }
          .alsh-curved-slide {
            width: 62vw;
            min-width: 205px;
          }
          .alsh-curved-track {
            gap: 14px;
          }
          .alsh-curved-top-bar {
            top: 38px;
          }
          .alsh-curved-bottom-bar {
            bottom: 38px;
          }
        }
      `}</style>

      {/* Hidden SVG defining the seamless concave panoramic lens clip-path */}
      <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M 0 0 Q 0.5 0.17 1 0 L 1 1 Q 0.5 0.83 0 1 Z" />
          </clipPath>
        </defs>
      </svg>

      {/* Section Header */}
      <div className="container">
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: "34px",
            flexWrap: "wrap",
            gap: "20px",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "5px 14px",
                borderRadius: "20px",
                backgroundColor: "rgba(212, 175, 55, 0.12)",
                border: "1px solid rgba(212, 175, 55, 0.35)",
                color: "#9e731b",
                fontSize: "12px",
                fontWeight: 700,
                letterSpacing: "0.8px",
                textTransform: "uppercase",
                marginBottom: "12px",
                boxShadow: "0 2px 8px rgba(212, 175, 55, 0.1)",
              }}
            >
              <Sparkles size={13} color="#9e731b" />
              <span>Couture in Motion</span>
            </div>

            <h2
              style={{
                fontSize: "34px",
                fontWeight: 800,
                color: "#111827",
                margin: 0,
                letterSpacing: "-0.6px",
                fontFamily: '"Plus Jakarta Sans", "Playfair Display", serif',
                lineHeight: "1.2",
              }}
            >
              Atelier on Instagram
              <span
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontWeight: 400,
                  fontStyle: "italic",
                  fontSize: "30px",
                  color: "#9e731b",
                  marginLeft: "10px",
                }}
              >
                — The Runway Edit
              </span>
            </h2>

            <p
              style={{
                fontSize: "14px",
                color: "#4b5563",
                margin: "8px 0 0 0",
                letterSpacing: "0.2px",
              }}
            >
              Runway debuts, bespoke bridal-groom fittings &amp; handcrafted zardozi inspirations from{" "}
              <strong style={{ color: "#111827" }}>@alsh_designer</strong>
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            {reels.length > 0 && (
              <button
                type="button"
                onClick={() => setIsAutoPaused((p) => !p)}
                aria-label={isAutoPaused ? "Resume glide" : "Pause glide"}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 14px",
                  borderRadius: "20px",
                  backgroundColor: "rgba(255, 255, 255, 0.85)",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                  color: "#363636",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {isAutoPaused ? <Play size={13} /> : <Pause size={13} />}
                <span>{isAutoPaused ? "Resume Motion" : "Pause Motion"}</span>
              </button>
            )}

            <a
              href="https://www.instagram.com/alsh_designer/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                textDecoration: "none",
                padding: "4px 10px 4px 4px",
                borderRadius: "30px",
                backgroundColor: "rgba(255, 255, 255, 0.8)",
                border: "1px solid rgba(212, 175, 55, 0.25)",
                boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
              }}
            >
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  padding: "2.5px",
                  background:
                    "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Image
                  src="/images/logo/favicon.png"
                  alt="Alsh Designer"
                  width={44}
                  height={44}
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    objectFit: "contain",
                    backgroundColor: "#0d1117",
                    border: "1.5px solid #ffffff",
                  }}
                />
              </div>
              <div style={{ textAlign: "left", lineHeight: "1.2" }}>
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#111827",
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                  }}
                >
                  <span>@alsh_designer</span>
                  <span style={{ color: "#d4af37", fontSize: "11px" }}>✓</span>
                </div>
                <div style={{ fontSize: "10px", color: "#4b5563" }}>Official Atelier</div>
              </div>
            </a>

            <a
              href="https://www.instagram.com/alsh_designer/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "10px 20px",
                borderRadius: "9px",
                background:
                  "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
                color: "#ffffff",
                fontSize: "13px",
                fontWeight: 700,
                textDecoration: "none",
                boxShadow: "0 4px 18px rgba(220, 39, 67, 0.35)",
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
              </svg>
              <span>Follow</span>
            </a>
          </div>
        </div>
      </div>

      {/* Empty State vs Full-Bleed Concave Curved Reels Marquee */}
      {reels.length === 0 ? (
        <div className="container">
          <div
            style={{
              padding: "54px 24px",
              textAlign: "center",
              backgroundColor: "rgba(255, 255, 255, 0.75)",
              backdropFilter: "blur(12px)",
              borderRadius: "20px",
              border: "1.5px dashed rgba(212, 175, 55, 0.35)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background:
                  "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#ffffff",
              }}
            >
              <Film size={26} />
            </div>
            <h3 style={{ margin: 0, fontSize: "20px", fontWeight: 700, color: "#111827" }}>
              Atelier Runway &amp; Wedding Reels
            </h3>
            <p style={{ margin: 0, fontSize: "13px", color: "#4b5563", maxWidth: "460px", lineHeight: "1.6" }}>
              New bespoke groom showcases and handcrafted zardozi reels from{" "}
              <strong>@alsh_designer</strong> will appear here.
            </p>
            <div style={{ display: "flex", gap: "10px", marginTop: "8px", flexWrap: "wrap", justifyContent: "center" }}>
              <a
                href="https://www.instagram.com/alsh_designer/"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  backgroundColor: "#111827",
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <span>Visit Instagram @alsh_designer</span>
                <ExternalLink size={13} />
              </a>
              <Link
                href="/admin/reels"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  backgroundColor: "rgba(212, 175, 55, 0.15)",
                  border: "1px solid rgba(212, 175, 55, 0.4)",
                  color: "#9e731b",
                  fontSize: "13px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <span>+ Upload Reels in Admin</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{ position: "relative", width: "100%" }}
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            handlePointerUp();
          }}
        >
          {/* Edge-to-Edge Concave Curved Viewport */}
          <div
            className="alsh-curved-viewport"
            style={{ clipPath: `url(#${clipId})` }}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <div ref={trackRef} className="alsh-curved-track">
              {loopReels.map(({ reel, key }) => (
                <CurvedReelCard
                  key={key}
                  instanceKey={key}
                  reel={reel}
                  isFocused={focusedKey === key}
                  onFocusToggle={handleFocusToggle}
                  isMuted={isMuted}
                  onToggleMute={toggleSound}
                  sectionInView={sectionInView}
                  wasDraggedRef={wasDraggedRef}
                />
              ))}
            </div>
          </div>

          {/* Floating Left / Right Glide Navigation Arrows */}
          <button
            type="button"
            onClick={() => nudgeCarousel(-1)}
            aria-label="Previous reels"
            style={{
              position: "absolute",
              top: "50%",
              left: "18px",
              transform: "translateY(-50%)",
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              backgroundColor: "rgba(255, 255, 255, 0.92)",
              border: "1px solid rgba(212, 175, 55, 0.45)",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              zIndex: 10,
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.14)",
            }}
          >
            <ChevronLeft size={22} />
          </button>

          <button
            type="button"
            onClick={() => nudgeCarousel(1)}
            aria-label="Next reels"
            style={{
              position: "absolute",
              top: "50%",
              right: "18px",
              transform: "translateY(-50%)",
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              backgroundColor: "rgba(255, 255, 255, 0.92)",
              border: "1px solid rgba(212, 175, 55, 0.45)",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              zIndex: 10,
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.14)",
            }}
          >
            <ChevronRight size={22} />
          </button>
        </div>
      )}
    </section>
  );
}
