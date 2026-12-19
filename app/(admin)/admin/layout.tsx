import React from "react";
import AdminLayoutClient from "@/components/admin/AdminLayoutClient";
import SessionProviderWrapper from "@/components/SessionProviderWrapper";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin Atelier | Alsh Designer Bespoke Menswear",
  description: "Bespoke Groom Wear & Luxury Indian Menswear Management Dashboard",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  // Redirect unauthenticated visitors to login
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }

  // Redirect non-admin users to their customer profile
  const role = (session.user as { role?: string }).role;
  if (role !== "ADMIN") {
    redirect("/account");
  }

  return (
    <SessionProviderWrapper>
      <style>{`
        /* Force standard native OS cursor throughout Admin Dashboard */
        html, body, #wrapper, .preload-wrapper {
          cursor: default !important;
        }
        .admin-panel,
        .admin-panel * {
          cursor: default !important;
        }
        .admin-panel a,
        .admin-panel a *,
        .admin-panel button,
        .admin-panel button *,
        .admin-panel [role="button"],
        .admin-panel [role="button"] *,
        .admin-panel select,
        .admin-panel option {
          cursor: pointer !important;
        }
        .admin-panel input,
        .admin-panel textarea {
          cursor: text !important;
        }
        /* Admin Typography - Plus Jakarta Sans */
        .admin-panel,
        .admin-panel * {
          font-family: "Plus Jakarta Sans", "Plus Jakarta Sans Fallback", ui-sans-serif, system-ui, sans-serif !important;
        }
        .admin-panel h1,
        .admin-panel h2,
        .admin-panel h3,
        .admin-panel h4,
        .admin-panel h5,
        .admin-panel h6 {
          font-family: "Plus Jakarta Sans", "Plus Jakarta Sans Fallback", ui-sans-serif, system-ui, sans-serif !important;
          letter-spacing: -0.025em;
        }
        .admin-panel p,
        .admin-panel span,
        .admin-panel div,
        .admin-panel label,
        .admin-panel a,
        .admin-panel button,
        .admin-panel input,
        .admin-panel select,
        .admin-panel textarea {
          font-family: "Plus Jakarta Sans", "Plus Jakarta Sans Fallback", ui-sans-serif, system-ui, sans-serif !important;
        }

        /* Hide royal luxury cursor elements on admin pages */
        .custom-cursor-dot,
        .custom-cursor-tail,
        .custom-cursor-ring {
          display: none !important;
          opacity: 0 !important;
          visibility: hidden !important;
        }

        /* ------------------------------------------------------------- */
        /* CLEAN SOBER ATELIER THEME SYSTEM (LIGHT DEFAULT + DARK TOGGLE) */
        /* ------------------------------------------------------------- */
        .admin-panel,
        .admin-panel[data-theme="light"] {
          --neu-bg: #f7f8fa;
          --neu-header-bg: #ffffff;
          --neu-sidebar-bg: #ffffff;
          --neu-surface: #ffffff;
          --neu-surface-hover: #f9fafb;
          --neu-surface-dark: #f3f4f6;
          --neu-card-bg: #ffffff;
          --neu-card-hover-bg: #ffffff;
          --neu-inset-bg: #f9fafb;
          --neu-btn-bg: #ffffff;
          --neu-btn-hover: #f3f4f6;
          --neu-icon-well-bg: #f3f4f6;
          --neu-shadow-dark: rgba(15, 23, 42, 0.05);
          --neu-shadow-light: transparent;
          --neu-shadow-subtle: 0 1px 2px rgba(15, 23, 42, 0.04);
          --neu-gold: #b58428;
          --neu-gold-hover: #9f711e;
          --neu-text-primary: #1a1a1a;
          --neu-text-secondary: #363636;
          --neu-text-muted: #363636;
          --neu-border: #e5e7eb;
          --neu-table-row-hover: #f9fafb;
          --neu-table-head: #f8fafc;
          --neu-modal-bg: #ffffff;
          --neu-nav-active-bg: rgba(181, 132, 40, 0.09);
          --neu-nav-hover-bg: #f3f4f6;
          --neu-scrollbar-track: #f3f4f6;
          --neu-scrollbar-thumb: #d1d5db;
          --neu-scrollbar-hover: #9ca3af;
        }

        .admin-panel[data-theme="dark"] {
          --neu-bg: #0f1115;
          --neu-header-bg: #14171d;
          --neu-sidebar-bg: #14171d;
          --neu-surface: #181b22;
          --neu-surface-hover: #1e222b;
          --neu-surface-dark: #111318;
          --neu-card-bg: #181b22;
          --neu-card-hover-bg: #1b1f27;
          --neu-inset-bg: #12141a;
          --neu-btn-bg: #1e222b;
          --neu-btn-hover: #262b36;
          --neu-icon-well-bg: #12141a;
          --neu-shadow-dark: rgba(0, 0, 0, 0.25);
          --neu-shadow-light: transparent;
          --neu-shadow-subtle: 0 1px 2px rgba(0, 0, 0, 0.25);
          --neu-gold: #d4af37;
          --neu-gold-hover: #e5c14d;
          --neu-text-primary: #f3f4f6;
          --neu-text-secondary: #9ca3af;
          --neu-text-muted: #6b7280;
          --neu-border: rgba(255, 255, 255, 0.08);
          --neu-table-row-hover: rgba(255, 255, 255, 0.03);
          --neu-table-head: #14171d;
          --neu-modal-bg: #181b22;
          --neu-nav-active-bg: rgba(212, 175, 55, 0.12);
          --neu-nav-hover-bg: #1e222b;
          --neu-scrollbar-track: #111318;
          --neu-scrollbar-thumb: #2a2f3a;
          --neu-scrollbar-hover: #3a4150;
        }

        /* Clean Flat Card (Zero heavy neumorphic shadows) */
        .admin-panel .neu-card {
          background: var(--neu-card-bg) !important;
          box-shadow: var(--neu-shadow-subtle) !important;
          border: 1px solid var(--neu-border) !important;
          border-radius: 12px;
          transition: border-color 0.2s ease, background-color 0.2s ease;
        }
        .admin-panel .neu-card:hover {
          box-shadow: 0 2px 8px var(--neu-shadow-dark) !important;
        }

        /* Clean Input / Inset */
        .admin-panel .neu-inset {
          background: var(--neu-inset-bg) !important;
          box-shadow: none !important;
          border: 1px solid var(--neu-border) !important;
          border-radius: 8px;
          color: var(--neu-text-primary) !important;
        }
        .admin-panel .neu-inset:focus {
          border-color: var(--neu-gold) !important;
          outline: none;
        }

        /* Clean Secondary Button */
        .admin-panel .neu-btn {
          background: var(--neu-btn-bg) !important;
          box-shadow: none !important;
          border: 1px solid var(--neu-border) !important;
          border-radius: 8px;
          color: var(--neu-text-primary) !important;
          transition: background-color 0.15s ease, border-color 0.15s ease;
          cursor: pointer;
        }
        .admin-panel .neu-btn:hover {
          background: var(--neu-btn-hover) !important;
          box-shadow: none !important;
          transform: none;
          color: var(--neu-text-primary) !important;
        }
        .admin-panel .neu-btn:active {
          box-shadow: none !important;
          transform: scale(0.99);
        }

        /* Clean Sober Gold Primary Button */
        .admin-panel .neu-btn-gold {
          background: var(--neu-gold) !important;
          box-shadow: none !important;
          border: 1px solid transparent !important;
          border-radius: 8px;
          color: #ffffff !important;
          font-weight: 600;
          transition: background-color 0.15s ease, opacity 0.15s ease;
          cursor: pointer;
        }
        .admin-panel[data-theme="dark"] .neu-btn-gold {
          color: #111827 !important;
        }
        .admin-panel .neu-btn-gold:hover {
          background: var(--neu-gold-hover) !important;
          box-shadow: none !important;
          transform: none;
        }
        .admin-panel .neu-btn-gold:active {
          box-shadow: none !important;
          transform: scale(0.99);
        }

        /* Clean Icon Badge */
        .admin-panel .neu-icon-well {
          background: var(--neu-icon-well-bg) !important;
          box-shadow: none !important;
          border: 1px solid var(--neu-border) !important;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Sleek Theme-Responsive Scrollbar */
        .admin-panel ::-webkit-scrollbar {
          width: 7px;
          height: 7px;
        }
        .admin-panel ::-webkit-scrollbar-track {
          background: var(--neu-scrollbar-track);
        }
        .admin-panel ::-webkit-scrollbar-thumb {
          background: var(--neu-scrollbar-thumb);
          border-radius: 4px;
        }
        .admin-panel ::-webkit-scrollbar-thumb:hover {
          background: var(--neu-scrollbar-hover);
        }

        /* ------------------------------------------------------------- */
        /* LIGHT MODE & UNIVERSAL SOBER OVERRIDES                        */
        /* ------------------------------------------------------------- */
        .admin-panel[data-theme="light"] {
          background-color: var(--neu-bg) !important;
          color: var(--neu-text-primary) !important;
        }
        .admin-panel[data-theme="dark"] {
          background-color: var(--neu-bg) !important;
          color: var(--neu-text-primary) !important;
        }

        .admin-panel header {
          background-color: var(--neu-header-bg) !important;
          border-bottom: 1px solid var(--neu-border) !important;
          box-shadow: none !important;
        }
        .admin-panel aside {
          background-color: var(--neu-sidebar-bg) !important;
          border-right: 1px solid var(--neu-border) !important;
          box-shadow: none !important;
        }

        .admin-panel .admin-sidebar-link {
          color: var(--neu-text-secondary) !important;
          background: transparent !important;
          box-shadow: none !important;
          border: 1px solid transparent !important;
        }
        .admin-panel .admin-sidebar-link:hover {
          color: var(--neu-text-primary) !important;
          background: var(--neu-nav-hover-bg) !important;
          box-shadow: none !important;
        }
        .admin-panel .admin-sidebar-link.active {
          color: var(--neu-gold) !important;
          background: var(--neu-nav-active-bg) !important;
          box-shadow: none !important;
          border: 1px solid rgba(181, 132, 40, 0.25) !important;
        }

        /* Table styling */
        .admin-panel table thead tr {
          background: var(--neu-table-head) !important;
          color: var(--neu-text-secondary) !important;
          border-bottom: 1px solid var(--neu-border) !important;
          box-shadow: none !important;
        }
        .admin-panel table tbody tr {
          border-bottom: 1px solid var(--neu-border) !important;
        }
        .admin-panel table tbody tr:hover {
          background-color: var(--neu-table-row-hover) !important;
        }
        .admin-panel[data-theme="light"] table td,
        .admin-panel[data-theme="light"] table td a {
          color: var(--neu-text-primary) !important;
        }

        /* Inputs, Textareas, Selects */
        .admin-panel input,
        .admin-panel textarea,
        .admin-panel select {
          color: var(--neu-text-primary) !important;
          background-color: var(--neu-inset-bg) !important;
          border-color: var(--neu-border) !important;
        }
        .admin-panel input::placeholder,
        .admin-panel textarea::placeholder {
          color: var(--neu-text-muted) !important;
          opacity: 0.78 !important;
        }
        .admin-panel[data-theme="light"] input::placeholder,
        .admin-panel[data-theme="light"] textarea::placeholder {
          color: #4f4f4f !important;
          opacity: 1 !important;
        }
        .admin-panel[data-theme="light"] select option {
          background-color: #ffffff !important;
          color: #111827 !important;
        }

        /* Light mode universal contrast safety for legacy inline colors */
        .admin-panel[data-theme="light"] h1,
        .admin-panel[data-theme="light"] h2,
        .admin-panel[data-theme="light"] h3,
        .admin-panel[data-theme="light"] h4,
        .admin-panel[data-theme="light"] h5 {
          color: var(--neu-text-primary) !important;
        }
        .admin-panel[data-theme="light"] [style*="color: #f0f6fc"],
        .admin-panel[data-theme="light"] [style*="color: rgb(240, 246, 252)"] {
          color: #111827 !important;
        }
        .admin-panel[data-theme="light"] [style*="color: #8b949e"],
        .admin-panel[data-theme="light"] [style*="color: rgb(139, 148, 158)"] {
          color: #363636 !important;
        }

        /* Modals & Backdrop */
        .admin-panel[data-theme="light"] [style*="backgroundColor: rgba(0, 0, 0, 0.75)"],
        .admin-panel[data-theme="light"] [style*="backgroundColor: rgba(0, 0, 0, 0.8)"],
        .admin-panel[data-theme="light"] [style*="background-color: rgba(0, 0, 0, 0.75)"] {
          background-color: rgba(15, 23, 42, 0.4) !important;
          backdrop-filter: blur(4px) !important;
        }
        .admin-panel .neu-card[style*="maxHeight: 90vh"],
        .admin-panel .neu-card[style*="max-height: 90vh"] {
          background: var(--neu-modal-bg) !important;
          color: var(--neu-text-primary) !important;
          box-shadow: 0 16px 40px rgba(15, 23, 42, 0.14) !important;
        }

        .admin-panel,
        .admin-panel .neu-card,
        .admin-panel .neu-inset,
        .admin-panel .neu-btn,
        .admin-panel aside,
        .admin-panel header {
          transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
        }
      `}</style>
      <AdminLayoutClient>{children}</AdminLayoutClient>
    </SessionProviderWrapper>
  );
}
