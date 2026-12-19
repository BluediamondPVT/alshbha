"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const [mensWearOpen, setMensWearOpen] = useState(false);
  const { data: session } = useSession();
  const [avatarError, setAvatarError] = useState(false);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([
    { id: "1", name: "Sherwani", slug: "sherwani" },
    { id: "2", name: "Indo Western", slug: "indo-western" },
    { id: "3", name: "Tuxedo Sets", slug: "tuxedo-sets" },
    { id: "4", name: "Bandi Sets", slug: "bandi-sets" },
    { id: "5", name: "Suits & Blazers", slug: "suits-blazers" },
  ]);

  React.useEffect(() => {
    let isMounted = true;
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories.filter((c: { slug: string }) => c.slug !== "sale"));
        }
      })
      .catch((err) => console.warn("MobileNav categories fetch error:", err));

    return () => {
      isMounted = false;
    };
  }, []);

  if (!isOpen) return null;

  const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

  return (
    <>
      {/* Backdrop */}
      <div
        className="offcanvas-backdrop fade show"
        onClick={onClose}
        style={{ zIndex: 1045 }}
      />

      {/* Offcanvas Drawer */}
      <div
        className="offcanvas offcanvas-start canvas-mb show"
        id="mobileMenu"
        style={{ visibility: "visible", zIndex: 1050 }}
        aria-modal="true"
        role="dialog"
      >
        <span
          className="icon-close icon-close-popup"
          onClick={onClose}
          aria-label="Close"
          role="button"
          tabIndex={0}
        />
        <div className="mb-canvas-content">
          {/* User Profile Header in Mobile Drawer */}
          {session?.user ? (
            <div
              style={{
                padding: "20px 18px",
                background: "linear-gradient(135deg, #171513 0%, #25201b 100%)",
                borderBottom: "1px solid rgba(212, 175, 55, 0.3)",
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
            >
              {session.user.image && !avatarError ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name || "User"}
                  width={46}
                  height={46}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  style={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "50%",
                    border: "2px solid #d4af37",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "46px",
                    height: "46px",
                    borderRadius: "50%",
                    backgroundColor: "#d4af37",
                    color: "#000",
                    fontWeight: 700,
                    fontSize: "18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {(session.user.name || "A")[0].toUpperCase()}
                </div>
              )}

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: "14px",
                    color: "#FAF8F5",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {session.user.name || "Royal Guest"}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "#a0988e",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {session.user.email}
                </div>
                {isAdmin ? (
                  <span
                    style={{
                      display: "inline-block",
                      marginTop: "3px",
                      padding: "2px 8px",
                      backgroundColor: "#d4af37",
                      color: "#000",
                      fontSize: "10px",
                      fontWeight: 700,
                      borderRadius: "3px",
                      letterSpacing: "0.5px",
                    }}
                  >
                    👑 ATELIER ADMIN
                  </span>
                ) : (
                  <span
                    style={{
                      display: "inline-block",
                      marginTop: "3px",
                      padding: "2px 8px",
                      backgroundColor: "rgba(212, 175, 55, 0.2)",
                      color: "#d4af37",
                      fontSize: "10px",
                      fontWeight: 600,
                      borderRadius: "3px",
                    }}
                  >
                    ROYAL MEMBER
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: "16px 18px",
                background: "linear-gradient(135deg, #171513 0%, #25201b 100%)",
                borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ color: "#d4af37", fontSize: "11px", fontWeight: 700, letterSpacing: "1px", textTransform: "uppercase" }}>
                  Alsh Designer Atelier
                </div>
                <div style={{ color: "#ffffff", fontSize: "14px", fontWeight: 600, marginTop: "2px" }}>
                  Bespoke Luxury Bridal &amp; Groom
                </div>
              </div>
              <Link
                href="/login"
                onClick={onClose}
                style={{
                  backgroundColor: "#d4af37",
                  color: "#000",
                  fontSize: "12px",
                  fontWeight: 600,
                  padding: "6px 14px",
                  borderRadius: "4px",
                  textDecoration: "none",
                }}
              >
                Sign In
              </Link>
            </div>
          )}

          <div className="mb-body">
            <ul className="nav-ul-mb" id="wrapper-menu-navigation">
              <li className="nav-mb-item">
                <Link href="/" className="mb-menu-link" onClick={onClose}>
                  <span>Home</span>
                </Link>
              </li>

              <li className="nav-mb-item">
                <div
                  className={`mb-menu-link ${mensWearOpen ? "" : "collapsed"}`}
                  onClick={() => setMensWearOpen(!mensWearOpen)}
                  role="button"
                  tabIndex={0}
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <span>Mens Wear</span>
                  <span
                    className="btn-open-sub"
                    style={{
                      transform: mensWearOpen ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s ease",
                    }}
                  />
                </div>
                {mensWearOpen && (
                  <div id="dropdown-menu-mens" className="collapse show">
                    <ul className="sub-nav-menu">
                      {categories.map((cat) => (
                        <li key={cat.id || cat.slug}>
                          <Link href={`/collections/${cat.slug}`} className="sub-nav-link" onClick={onClose}>
                            {cat.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>

              <li className="nav-mb-item">
                <Link href="/collections/sale" className="mb-menu-link menu-sale-highlight" onClick={onClose}>
                  <span className="sale-text-wrapper">
                    <span>Sale</span>
                    <span className="menu-sale-badge">HOT 🔥</span>
                  </span>
                </Link>
              </li>

              <li className="nav-mb-item">
                <Link href="/about" className="mb-menu-link" onClick={onClose}>
                  <span>About Us</span>
                </Link>
              </li>

              <li className="nav-mb-item">
                <Link href="/faq" className="mb-menu-link" onClick={onClose}>
                  <span>FAQ</span>
                </Link>
              </li>

              <li className="nav-mb-item">
                <Link href="/contact" className="mb-menu-link" onClick={onClose}>
                  <span>Contact Us</span>
                </Link>
              </li>

              {/* Logged in member links inside menu */}
              {session?.user && (
                <>
                  <li className="nav-mb-item" style={{ borderTop: "1px dashed rgba(0,0,0,0.08)", marginTop: "8px", paddingTop: "8px" }}>
                    <Link
                      href="/account"
                      className="mb-menu-link"
                      onClick={onClose}
                      style={{ color: "#B58428", fontWeight: 600 }}
                    >
                      <span>👤 My Royal Profile &amp; Measurements</span>
                    </Link>
                  </li>

                  {isAdmin && (
                    <li className="nav-mb-item">
                      <Link
                        href="/admin"
                        className="mb-menu-link"
                        onClick={onClose}
                        style={{ color: "#d4af37", fontWeight: 700 }}
                      >
                        <span> Admin Dashboard</span>
                      </Link>
                    </li>
                  )}
                </>
              )}
            </ul>
          </div>

          <div className="mb-bottom" style={{ flexDirection: "column", gap: "12px", alignItems: "stretch" }}>
            {session?.user ? (
              <>
                <Link
                  href="/account"
                  className="site-nav-icon"
                  onClick={onClose}
                  style={{ justifyContent: "flex-start", gap: "10px" }}
                >
                  <i className="icon icon-account" style={{ color: "#B58428" }} />
                  <span>My Account</span>
                </Link>
                <Link
                  href="/wishlist"
                  className="site-nav-icon"
                  onClick={onClose}
                  style={{ justifyContent: "flex-start", gap: "10px" }}
                >
                  <i className="icon icon-heart" />
                  <span>Wishlist</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    signOut({ callbackUrl: "/" });
                  }}
                  className="site-nav-icon"
                  style={{
                    border: "none",
                    background: "transparent",
                    cursor: "pointer",
                    color: "#dc3545",
                    justifyContent: "flex-start",
                    gap: "10px",
                    padding: "8px 0",
                    textAlign: "left",
                    fontSize: "14px",
                  }}
                >
                  <span style={{ fontSize: "16px" }}>🚪</span>
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="site-nav-icon" onClick={onClose}>
                  <i className="icon icon-account" />
                  <span>Login / Register</span>
                </Link>
                <Link href="/wishlist" className="site-nav-icon" onClick={onClose}>
                  <i className="icon icon-heart" />
                  <span>Wishlist</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
