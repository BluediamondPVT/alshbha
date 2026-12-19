"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";

export default function NewsletterPopup() {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);
  const [isShown, setIsShown] = useState(false);
  const [phone, setPhone] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Live dynamic popup settings
  const [popupConfig, setPopupConfig] = useState({
    popupImage: "/images/item/banner-newleter.jpg",
    popupTitle: "Don't miss out",
    popupSubtitle: "Be the first one to get the new product at early bird prices.",
    popupActive: true,
  });

  const handleClose = useCallback(() => {
    setIsShown(false);
    setTimeout(() => {
      setIsMounted(false);
    }, 320);
  }, []);

  const handleDismiss = useCallback(() => {
    sessionStorage.setItem("alsh_newsletter_dismissed", "true");
    handleClose();
  }, [handleClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const cleaned = phone.trim().replace(/[^\d+]/g, "");
    const digitsOnly = cleaned.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/popup/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleaned }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit number");
      }

      setIsSubmitted(true);
      sessionStorage.setItem("alsh_newsletter_dismissed", "true");
      setTimeout(() => {
        handleClose();
      }, 2600);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    // Only auto-trigger on the homepage
    if (pathname !== "/") return;

    const isDismissed = sessionStorage.getItem("alsh_newsletter_dismissed");
    if (isDismissed) return;

    let isMountedLocal = true;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let innerTimer: ReturnType<typeof setTimeout> | null = null;
    const controller = new AbortController();

    // Fetch live popup settings from database
    fetch("/api/popup", { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (!isMountedLocal) return;
        if (data.success && data.settings) {
          setPopupConfig(data.settings);
          if (data.settings.popupActive === false) {
            // Popup disabled in admin
            return;
          }
        }

        timer = setTimeout(() => {
          if (!isMountedLocal) return;
          setIsMounted(true);
          requestAnimationFrame(() => {
            if (!isMountedLocal) return;
            innerTimer = setTimeout(() => {
              if (isMountedLocal) setIsShown(true);
            }, 50);
          });
        }, 1800); // 1.8s delay matching royal entrance
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          console.warn("Popup settings fetch error:", err);
        }
      });

    return () => {
      isMountedLocal = false;
      controller.abort();
      if (timer) clearTimeout(timer);
      if (innerTimer) clearTimeout(innerTimer);
    };
  }, [pathname]);

  // Support manual trigger from anywhere if needed (e.g. testing or header link)
  useEffect(() => {
    const handleManualOpen = () => {
      setIsMounted(true);
      requestAnimationFrame(() => {
        setTimeout(() => setIsShown(true), 50);
      });
    };
    window.addEventListener("alsh:open-newsletter", handleManualOpen);
    return () => window.removeEventListener("alsh:open-newsletter", handleManualOpen);
  }, []);

  // Handle ESC key to dismiss
  useEffect(() => {
    if (!isShown) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isShown, handleClose]);

  if (!isMounted) return null;

  return (
    <>
      {/* Modal Backdrop with smooth fade */}
      <div
        className={`modal-backdrop fade ${isShown ? "show" : ""}`}
        onClick={handleClose}
        style={{
          zIndex: 1060,
          backgroundColor: "rgba(0, 0, 0, 0.65)",
          backdropFilter: isShown ? "blur(3px)" : "blur(0px)",
          transition: "opacity 0.3s ease, backdrop-filter 0.3s ease",
        }}
      />

      {/* Auto Popup Newsletter Modal */}
      <div
        className={`modal modalCentered fade auto-popup modal-newleter ${isShown ? "show" : ""}`}
        id="auto-popup"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        style={{
          display: "block",
          zIndex: 1065,
          pointerEvents: isShown ? "auto" : "none",
          transition: "opacity 0.3s ease",
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <div
          className="modal-dialog modal-dialog-centered"
          style={{
            maxWidth: "625px",
            margin: "1.75rem auto",
            transition: "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease",
            transform: isShown ? "translate(0, 0) scale(1)" : "translate(0, -30px) scale(0.95)",
            opacity: isShown ? 1 : 0,
            pointerEvents: "auto",
          }}
        >
          <div
            className="modal-content"
            style={{
              borderRadius: "10px",
              overflow: "hidden",
              border: "none",
              backgroundColor: "#ffffff",
              boxShadow: "0 25px 60px -10px rgba(0, 0, 0, 0.4)",
            }}
          >
            {/* Modal Top with Banner Image */}
            <div className="modal-top position-relative" style={{ borderRadius: "10px 10px 0 0", overflow: "hidden", backgroundColor: "#f5f5f5" }}>
              <Image
                src={popupConfig.popupImage || "/images/item/banner-newleter.jpg"}
                alt={popupConfig.popupTitle}
                width={520}
                height={340}
                sizes="(max-width: 576px) 95vw, 520px"
                style={{ width: "100%", height: "auto", display: "block", maxHeight: "380px", objectFit: "cover" }}
              />
              <span
                className="icon icon-close btn-hide-popup"
                onClick={handleClose}
                role="button"
                tabIndex={0}
                aria-label="Close"
                style={{
                  position: "absolute",
                  top: "13px",
                  right: "13px",
                  width: "30px",
                  height: "30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "999px",
                  backgroundColor: "#ffffff",
                  color: "#171513",
                  fontSize: "12px",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                  transition: "transform 0.2s ease",
                }}
              />
            </div>

            {/* Modal Bottom Content */}
            <div className="modal-bottom" style={{ padding: "35px 37px 25px", backgroundColor: "#ffffff" }}>
              <h4
                className="text-center"
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: "28px",
                  fontWeight: 600,
                  color: "#111111",
                  marginBottom: "12px",
                  letterSpacing: "-0.2px",
                }}
              >
                {popupConfig.popupTitle || "Don't miss out"}
              </h4>
              <h6
                className="text-center text-muted"
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: "14px",
                  fontWeight: 400,
                  color: "#666666",
                  lineHeight: "1.6",
                  padding: "0 25px",
                  margin: "0 auto 24px",
                  maxWidth: "420px",
                }}
              >
                {popupConfig.popupSubtitle || "Be the first one to get the new product at early bird prices."}
              </h6>

              {isSubmitted ? (
                <div
                  className="text-center p-3 rounded mb-3"
                  style={{ backgroundColor: "#FAF8F5", border: "1px solid #B58428" }}
                >
                  <p className="mb-0 fw-6" style={{ color: "#B58428", fontSize: "14px" }}>
                    ✦ Thank you! You are on our Royal VIP list. We will send private early-bird drops to your WhatsApp!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="form-newsletter subscribe-form mb_20">
                  {errorMessage && (
                    <div
                      style={{
                        padding: "8px 12px",
                        borderRadius: "4px",
                        backgroundColor: "#fef2f2",
                        border: "1px solid #fecaca",
                        color: "#dc2626",
                        fontSize: "12px",
                        marginBottom: "12px",
                        textAlign: "center",
                      }}
                    >
                      {errorMessage}
                    </div>
                  )}

                  <div className="subscribe-content">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        borderRadius: "4px",
                        border: "1px solid #e5e5e5",
                        backgroundColor: "#ffffff",
                        overflow: "hidden",
                        transition: "border-color 0.2s ease",
                      }}
                    >
                      <div
                        style={{
                          padding: "12px 14px",
                          backgroundColor: "#f9fafb",
                          borderRight: "1px solid #e5e5e5",
                          fontSize: "13px",
                          fontWeight: 600,
                          color: "#374151",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          userSelect: "none",
                        }}
                      >
                        <span>🇮🇳</span>
                        <span>+91</span>
                      </div>
                      <input
                        type="tel"
                        name="phone"
                        className="subscribe-email"
                        placeholder="WhatsApp / Mobile Number *"
                        tabIndex={0}
                        aria-required="true"
                        autoComplete="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{
                          border: "none",
                          padding: "12px 14px",
                          fontSize: "14px",
                          width: "100%",
                          outline: "none",
                          backgroundColor: "transparent",
                        }}
                      />
                    </div>

                    <div className="button-submit">
                      <button
                        className="subscribe-button tf-btn btn-fill radius-3 w-100 justify-content-center text-uppercase"
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                          backgroundColor: "#171513",
                          borderColor: "#171513",
                          padding: "14px 24px",
                          fontSize: "13px",
                          fontWeight: 600,
                          letterSpacing: "1px",
                          borderRadius: "4px",
                          marginTop: "12px",
                          opacity: isSubmitting ? 0.7 : 1,
                          cursor: isSubmitting ? "not-allowed" : "pointer",
                        }}
                      >
                        {isSubmitting ? "Saving..." : "Keep me updated"}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="text-center">
                <span
                  onClick={handleDismiss}
                  className="text_black-2 fw-5 font-2 btn-hide-popup"
                  role="button"
                  tabIndex={0}
                  style={{
                    cursor: "pointer",
                    fontSize: "13px",
                    textDecoration: "underline",
                    color: "#777777",
                  }}
                >
                  Not interested
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
