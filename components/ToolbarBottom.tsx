"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

interface ToolbarBottomProps {
  onOpenMobileMenu?: () => void;
  onOpenShopMenu?: () => void;
  onOpenSearch?: () => void;
  onOpenCart?: () => void;
  cartCount?: number;
  wishlistCount?: number;
}

export default function ToolbarBottom({
  onOpenMobileMenu,
  onOpenShopMenu,
  onOpenSearch,
  onOpenCart,
  cartCount = 0,
  wishlistCount = 0,
}: ToolbarBottomProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [avatarError, setAvatarError] = useState(false);

  const handleSearchClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onOpenSearch) {
      onOpenSearch();
    } else {
      window.dispatchEvent(new CustomEvent("alsh:open-search"));
    }
  };

  const handleShopClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onOpenShopMenu) {
      onOpenShopMenu();
    } else if (onOpenMobileMenu) {
      onOpenMobileMenu();
    }
  };

  const handleCartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onOpenCart) {
      onOpenCart();
    }
  };

  const isShopActive = pathname.startsWith("/collections");
  const isAccountActive = pathname === "/account" || pathname === "/login" || pathname === "/register";
  const isWishlistActive = pathname === "/wishlist";
  const isCartActive = pathname === "/view-cart" || pathname === "/checkout";

  return (
    <>
      <style>{`
        .tf-toolbar-bottom {
          display: none !important;
          position: fixed;
          z-index: 200;
          bottom: 0;
          left: 0;
          right: 0;
          background-color: #ffffff;
          box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.08);
          border-top: 1px solid rgba(0, 0, 0, 0.06);
        }
        @media (max-width: 1150px) {
          .tf-toolbar-bottom {
            display: flex !important;
          }
        }
      `}</style>
      <div className="tf-toolbar-bottom type-1150">
        {/* 1. Shop Item */}
        <div className={`toolbar-item ${isShopActive ? "active" : ""}`}>
          <a
            href="#toolbarShopmb"
            onClick={handleShopClick}
            aria-label="Shop Menu"
            role="button"
          >
            <div className="toolbar-icon">
              <i className="icon-shop" />
            </div>
            <div className="toolbar-label">Shop</div>
          </a>
        </div>

        {/* 2. Search Item */}
        <div className="toolbar-item">
          <a
            href="#canvasSearch"
            onClick={handleSearchClick}
            aria-label="Search Catalog"
            role="button"
          >
            <div className="toolbar-icon">
              <i className="icon-search" />
            </div>
            <div className="toolbar-label">Search</div>
          </a>
        </div>

        {/* 3. Account Item */}
        <div className={`toolbar-item ${isAccountActive ? "active" : ""}`}>
          <Link
            href={session?.user ? "/account" : "/login"}
            aria-label={session?.user ? "Royal Account Profile" : "Account Login"}
          >
            <div
              className="toolbar-icon"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "24px",
              }}
            >
              {session?.user ? (
                session.user.image && !avatarError ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User"}
                    width={22}
                    height={22}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      border: "1.5px solid #d4af37",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "50%",
                      backgroundColor: "#d4af37",
                      color: "#000",
                      fontWeight: 700,
                      fontSize: "11px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {(session.user.name || "A")[0].toUpperCase()}
                  </div>
                )
              ) : (
                <i className="icon-account" />
              )}
            </div>
            <div
              className="toolbar-label"
              style={{
                maxWidth: "60px",
                textOverflow: "ellipsis",
                overflow: "hidden",
                whiteSpace: "nowrap",
                color: session?.user ? "#B58428" : undefined,
                fontWeight: session?.user ? 600 : undefined,
              }}
            >
              {session?.user
                ? session.user.name
                  ? session.user.name.split(" ")[0]
                  : "Profile"
                : "Account"}
            </div>
          </Link>
        </div>

        {/* 4. Wishlist Item */}
        <div className={`toolbar-item ${isWishlistActive ? "active" : ""}`}>
          <Link href="/wishlist" aria-label="Royal Wishlist">
            <div className="toolbar-icon">
              <i className="icon-heart" />
              <div className="toolbar-count">{wishlistCount}</div>
            </div>
            <div className="toolbar-label">Wishlist</div>
          </Link>
        </div>

        {/* 5. Cart Item */}
        <div className={`toolbar-item ${isCartActive ? "active" : ""}`}>
          <a
            href="#shoppingCart"
            onClick={handleCartClick}
            aria-label="Shopping Cart"
            role="button"
          >
            <div className="toolbar-icon">
              <i className="icon-bag" />
              <div className="toolbar-count">{cartCount}</div>
            </div>
            <div className="toolbar-label">Cart</div>
          </a>
        </div>
      </div>
    </>
  );
}
