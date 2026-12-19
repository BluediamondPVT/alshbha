"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useAdmin } from "./AdminLayoutClient";
import {
  LayoutDashboard,
  Shirt,
  Film,
  MessageSquare,
  FolderTree,
  ExternalLink,
  LogOut,
  ChevronLeft,
  Sparkles,
  Users,
  Crosshair,
} from "lucide-react";

const navItems = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: <LayoutDashboard size={17} strokeWidth={1.8} />,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: <Shirt size={17} strokeWidth={1.8} />,
  },
  {
    label: "Instagram Reels",
    href: "/admin/reels",
    icon: <Film size={17} strokeWidth={1.8} />,
  },
  {
    label: "WhatsApp Orders",
    href: "/admin/orders",
    icon: <MessageSquare size={17} strokeWidth={1.8} />,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: <FolderTree size={17} strokeWidth={1.8} />,
  },
  {
    label: "Hero Showcase",
    href: "/admin/hero",
    icon: <Crosshair size={17} strokeWidth={1.8} />,
  },
  {
    label: "VIP Popup",
    href: "/admin/popup",
    icon: <Sparkles size={17} strokeWidth={1.8} />,
  },
  {
    label: "VIP Leads",
    href: "/admin/leads",
    icon: <Users size={17} strokeWidth={1.8} />,
  },
  {
    label: "Live Store",
    href: "/",
    icon: <ExternalLink size={17} strokeWidth={1.8} />,
    external: true,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleSidebar } = useAdmin();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isLogoutHovered, setIsLogoutHovered] = useState(false);

  return (
    <aside
      style={{
        width: isCollapsed ? "72px" : "244px",
        minHeight: "100vh",
        backgroundColor: "var(--neu-sidebar-bg)",
        borderRight: "1px solid var(--neu-border)",
        display: "flex",
        flexDirection: "column",
        color: "var(--neu-text-primary)",
        transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
        position: "relative",
        flexShrink: 0,
        zIndex: 50,
      }}
    >
      {/* Brand Header with Alsh Designer Logo & Toggle - Exactly 56px */}
      <div
        style={{
          height: "56px",
          display: "flex",
          alignItems: "center",
          justifyContent: isCollapsed ? "center" : "space-between",
          padding: isCollapsed ? "0 10px" : "0 14px",
          borderBottom: "1px solid var(--neu-border, rgba(255, 255, 255, 0.04))",
          flexShrink: 0,
          gap: "8px",
        }}
      >
        {isCollapsed ? (
          <Link
            href="/admin"
            className="neu-inset"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
              padding: "6px",
              borderRadius: "10px",
            }}
            title="Alsh Designer Atelier"
          >
            <Image
              src="/images/logo/favicon.png"
              alt="Alsh Designer"
              width={28}
              height={28}
              style={{
                width: "28px",
                height: "28px",
                objectFit: "contain",
                display: "block",
                filter: "drop-shadow(0 2px 6px rgba(212, 175, 55, 0.35))",
              }}
            />
          </Link>
        ) : (
          <Link
            href="/admin"
            style={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
              overflow: "hidden",
              maxWidth: "165px",
              padding: "4px 8px",
              borderRadius: "8px",
            }}
          >
            <Image
              src="/images/logo.png"
              alt="Alsh Designer"
              width={110}
              height={34}
              style={{
                height: "34px",
                width: "auto",
                maxWidth: "155px",
                objectFit: "contain",
                display: "block",
              }}
            />
          </Link>
        )}

        {/* Sidebar Collapse Toggle Button (in expanded mode) */}
        {!isCollapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
            className="neu-btn"
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "9px",
              border: "1px solid var(--neu-border, rgba(255, 255, 255, 0.05))",
              color: "var(--neu-gold, #d4af37)",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.2s ease",
              padding: 0,
            }}
          >
            <ChevronLeft size={14} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Navigation Items */}
      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          flex: 1,
          padding: isCollapsed ? "16px 8px" : "16px 12px",
          overflowY: "auto",
        }}
      >
        {navItems.map((item, index) => {
          const isActive = pathname === item.href;
          const isHovered = hoveredIndex === index;

          return (
            <div
              key={item.href}
              style={{ position: "relative" }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <Link
                href={item.href}
                target={item.external ? "_blank" : undefined}
                className={`admin-sidebar-link ${isActive ? "active" : ""}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: isCollapsed ? "center" : "flex-start",
                  gap: isCollapsed ? "0" : "12px",
                  padding: isCollapsed ? "12px 0" : "10px 14px",
                  borderRadius: "8px",
                  fontSize: "13px",
                  fontWeight: isActive ? 600 : 500,
                  color: isActive
                    ? "var(--neu-gold)"
                    : item.external
                    ? "var(--neu-gold)"
                    : isHovered
                    ? "var(--neu-text-primary)"
                    : "var(--neu-text-secondary)",
                  background: isActive
                    ? "var(--neu-nav-active-bg)"
                    : isHovered
                    ? "var(--neu-nav-hover-bg)"
                    : "transparent",
                  border: isActive
                    ? "1px solid rgba(181, 132, 40, 0.25)"
                    : "1px solid transparent",
                  textDecoration: "none",
                  transition: "background-color 0.15s ease, color 0.15s ease",
                  width: "100%",
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isActive ? "var(--neu-gold)" : "inherit",
                    flexShrink: 0,
                  }}
                >
                  {item.icon}
                </span>

                {!isCollapsed && (
                  <>
                    <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.label}
                    </span>
                    {item.external && (
                      <span style={{ marginLeft: "auto", fontSize: "11px", opacity: 0.7 }}>↗</span>
                    )}
                  </>
                )}
              </Link>

              {/* Floating Tooltip when Collapsed */}
              {isCollapsed && isHovered && (
                <div
                  style={{
                    position: "absolute",
                    left: "100%",
                    top: "50%",
                    transform: "translateY(-50%)",
                    marginLeft: "12px",
                    backgroundColor: "var(--neu-surface)",
                    color: "var(--neu-text-primary)",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    border: "1px solid var(--neu-border)",
                    boxShadow: "0 4px 12px var(--neu-shadow-dark)",
                    zIndex: 9999,
                    pointerEvents: "none",
                  }}
                >
                  <span style={{ color: isActive ? "#d4af37" : "inherit" }}>{item.label}</span>
                  {item.external && <span style={{ marginLeft: "4px", color: "#d4af37" }}>↗</span>}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Area: Sign Out Button + DB Status */}
      <div
        style={{
          padding: isCollapsed ? "12px 8px" : "14px 12px",
          borderTop: "1px solid var(--neu-border, rgba(255, 255, 255, 0.04))",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          flexShrink: 0,
        }}
      >
        {/* Sign Out Button */}
        {isCollapsed ? (
          <div style={{ position: "relative", width: "100%" }}>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              onMouseEnter={() => setIsLogoutHovered(true)}
              onMouseLeave={() => setIsLogoutHovered(false)}
              title="Sign Out"
              aria-label="Sign Out"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
                padding: "10px 0",
                borderRadius: "8px",
                background: isLogoutHovered ? "rgba(239, 68, 68, 0.1)" : "transparent",
                border: "1px solid rgba(239, 68, 68, 0.25)",
                color: "#dc2626",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <LogOut size={16} strokeWidth={2} />
            </button>
            {isLogoutHovered && (
              <div
                style={{
                  position: "absolute",
                  left: "100%",
                  top: "50%",
                  transform: "translateY(-50%)",
                  marginLeft: "12px",
                  backgroundColor: "var(--neu-surface)",
                  color: "#dc2626",
                  padding: "6px 12px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  boxShadow: "0 4px 12px var(--neu-shadow-dark)",
                  zIndex: 9999,
                  pointerEvents: "none",
                }}
              >
                Sign Out
              </div>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            onMouseEnter={() => setIsLogoutHovered(true)}
            onMouseLeave={() => setIsLogoutHovered(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              width: "100%",
              padding: "9px 14px",
              borderRadius: "8px",
              background: isLogoutHovered ? "rgba(239, 68, 68, 0.08)" : "transparent",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              color: "#dc2626",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease",
              textAlign: "left",
            }}
          >
            <LogOut size={15} strokeWidth={2} />
            <span>Sign Out</span>
          </button>
        )}
      </div>
    </aside>
  );
}
