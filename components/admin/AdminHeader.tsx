"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useAdmin } from "./AdminLayoutClient";
import { PanelLeft, PanelLeftClose, Sun, Moon } from "lucide-react";

interface AdminHeaderProps {
  title: string;
  subtitle?: string;
}

export default function AdminHeader({ title, subtitle }: AdminHeaderProps) {
  const { data: session } = useSession();
  const { isCollapsed, toggleSidebar, theme, toggleTheme } = useAdmin();
  const [avatarError, setAvatarError] = useState(false);

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "56px",
        padding: "0 22px",
        backgroundColor: "var(--neu-header-bg)",
        borderBottom: "1px solid var(--neu-border)",
        color: "var(--neu-text-primary)",
        flexShrink: 0,
        position: "relative",
        zIndex: 40,
      }}
    >
      {/* Left: Sidebar Toggle + Title */}
      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="neu-btn"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "32px",
            height: "32px",
            borderRadius: "9px",
            border: "1px solid var(--neu-border, rgba(255, 255, 255, 0.05))",
            color: isCollapsed ? "var(--neu-gold, #d4af37)" : "var(--neu-text-secondary, #8b949e)",
            cursor: "pointer",
            transition: "all 0.2s ease",
            padding: 0,
            flexShrink: 0,
          }}
        >
          {isCollapsed ? (
            <PanelLeft size={16} strokeWidth={2} />
          ) : (
            <PanelLeftClose size={16} strokeWidth={2} />
          )}
        </button>

        <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
          <h1 style={{ margin: 0, fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary, #f0f6fc)", letterSpacing: "0.2px" }}>
            {title}
          </h1>
          {subtitle && (
            <span style={{ fontSize: "12px", color: "var(--neu-text-secondary, #8b949e)", fontWeight: 400 }}>
              — {subtitle}
            </span>
          )}
        </div>
      </div>

      {/* Right: Theme Toggle + Profile Avatar */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        {/* Clean Theme Switcher */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="neu-btn"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "6px",
            height: "32px",
            padding: "0 11px",
            borderRadius: "8px",
            fontSize: "12px",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {theme === "dark" ? (
            <>
              <Sun size={14} strokeWidth={2} style={{ color: "var(--neu-gold)" }} />
              <span style={{ fontSize: "12px", color: "var(--neu-text-primary)" }}>Light</span>
            </>
          ) : (
            <>
              <Moon size={14} strokeWidth={2} style={{ color: "var(--neu-text-secondary)" }} />
              <span style={{ fontSize: "12px", color: "var(--neu-text-primary)" }}>Dark</span>
            </>
          )}
        </button>

        <div
          title={`${session?.user?.name || "Admin"} (${session?.user?.email || ""}) - Master Admin`}
          style={{
            display: "flex",
            alignItems: "center",
            cursor: "pointer",
            position: "relative",
            padding: "2px",
            borderRadius: "50%",
            border: "1px solid var(--neu-border)",
            background: "var(--neu-surface)",
          }}
        >
          {session?.user?.image && !avatarError ? (
            <Image
              src={session.user.image}
              alt={session.user.name || "Admin"}
              width={30}
              height={30}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                border: "2px solid #d4af37",
                objectFit: "cover",
                display: "block",
              }}
            />
          ) : (
            <div
              style={{
                width: "30px",
                height: "30px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #d4af37 0%, #b89628 100%)",
                color: "#171513",
                fontWeight: 800,
                fontSize: "13px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {(session?.user?.name || "A")[0].toUpperCase()}
            </div>
          )}

          {/* Active online green dot */}
          <span
            style={{
              position: "absolute",
              bottom: "0px",
              right: "0px",
              width: "9px",
              height: "9px",
              backgroundColor: "#22c55e",
              border: "2px solid var(--neu-header-bg)",
              borderRadius: "50%",
            }}
          />
        </div>
      </div>
    </header>
  );
}
