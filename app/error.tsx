"use client";

import React, { useEffect } from "react";
import Link from "next/link";

export default function GlobalSegmentError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled route error:", error);
  }, [error]);

  return (
    <section
      style={{
        minHeight: "75vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 20px",
        background: "radial-gradient(ellipse at top, #faf7f2 0%, #f3ece0 100%)",
      }}
    >
      <div
        style={{
          maxWidth: "520px",
          width: "100%",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: "1px solid rgba(212, 175, 55, 0.3)",
          boxShadow: "0 12px 36px rgba(15, 23, 42, 0.08)",
          padding: "40px 28px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: "11px",
            fontWeight: 700,
            letterSpacing: "1.4px",
            textTransform: "uppercase",
            color: "#9e731b",
            marginBottom: "10px",
          }}
        >
          Alsh Designer Atelier
        </div>
        <h2
          style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "28px",
            fontWeight: 600,
            color: "#111827",
            margin: "0 0 12px 0",
          }}
        >
          Something went wrong
        </h2>
        <p
          style={{
            fontSize: "14px",
            color: "#363636",
            lineHeight: "1.6",
            margin: "0 0 24px 0",
          }}
        >
          We encountered a temporary issue while loading this page. Please try refreshing or return to our boutique homepage.
        </p>

        <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              padding: "11px 24px",
              borderRadius: "8px",
              backgroundColor: "#171513",
              color: "#ffffff",
              border: "none",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
          <Link
            href="/"
            style={{
              padding: "11px 24px",
              borderRadius: "8px",
              backgroundColor: "#ffffff",
              color: "#171513",
              border: "1px solid #d1d5db",
              fontSize: "13px",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Back to Boutique
          </Link>
        </div>
      </div>
    </section>
  );
}
