"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { type Product } from "@/lib/catalog";
import { formatINR, WHATSAPP_PHONE } from "@/lib/cartStore";

interface HeaderProps {
  onOpenMobileMenu?: () => void;
  onOpenCart?: () => void;
  isSearchOpen?: boolean;
  onOpenSearch?: () => void;
  onCloseSearch?: () => void;
  cartCount?: number;
  wishlistCount?: number;
}

export default function Header({
  onOpenMobileMenu,
  onOpenCart,
  isSearchOpen: isSearchOpenProp,
  onOpenSearch,
  onCloseSearch,
  cartCount = 0,
  wishlistCount = 0,
}: HeaderProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  const [isSticky, setIsSticky] = useState(false);
  const [headerTop, setHeaderTop] = useState<string | undefined>(undefined);
  const [internalSearchOpen, setInternalSearchOpen] = useState(false);

  const isSearchOpen = isSearchOpenProp !== undefined ? isSearchOpenProp : internalSearchOpen;
  const setIsSearchOpen = (open: boolean) => {
    if (open) {
      if (onOpenSearch) onOpenSearch();
      else setInternalSearchOpen(true);
    } else {
      if (onCloseSearch) onCloseSearch();
      else setInternalSearchOpen(false);
    }
  };
  const { data: session } = useSession();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [announcementIndex, setAnnouncementIndex] = useState(2); // Default to "Time to refresh your wardrobe."
  const [rawSearchResults, setRawSearchResults] = useState<Product[]>([]);
  const searchResults = searchQuery.trim() ? rawSearchResults : [];
  const [inspirationProducts, setInspirationProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([
    { id: "1", name: "Sherwani", slug: "sherwani" },
    { id: "2", name: "Indo Western", slug: "indo-western" },
    { id: "3", name: "Tuxedo Sets", slug: "tuxedo-sets" },
    { id: "4", name: "Bandi Sets", slug: "bandi-sets" },
    { id: "5", name: "Suits & Blazers", slug: "suits-blazers" },
  ]);

  // Fetch dynamic categories once per session (avoid refetching full product catalog on mount)
  useEffect(() => {
    let isMounted = true;
    try {
      const cached = sessionStorage.getItem("alsh_nav_categories");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => {
            if (isMounted) setCategories(parsed);
          });
          return;
        }
      }
    } catch {
      // ignore storage errors
    }

    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data.success && Array.isArray(data.categories) && data.categories.length > 0) {
          const filtered = data.categories.filter((c: { slug: string }) => c.slug !== "sale");
          setCategories(filtered);
          try {
            sessionStorage.setItem("alsh_nav_categories", JSON.stringify(filtered));
          } catch {
            // ignore storage errors
          }
        }
      })
      .catch((err) => console.warn("Header categories fetch error:", err));

    return () => {
      isMounted = false;
    };
  }, []);

  // Lazy-fetch 3 inspiration items only when search drawer is opened
  useEffect(() => {
    if (!isSearchOpen || inspirationProducts.length > 0) return;
    let isMounted = true;
    fetch("/api/products?limit=3")
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data?.success && Array.isArray(data.products)) {
          setInspirationProducts(data.products);
        }
      })
      .catch((err) => console.warn("Header inspiration fetch error:", err));
    return () => {
      isMounted = false;
    };
  }, [isSearchOpen, inspirationProducts.length]);

  // Debounced server-side search only when user types a query
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/products?search=${encodeURIComponent(trimmed)}&limit=8`, {
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((data) => {
          if (data?.success && Array.isArray(data.products)) {
            setRawSearchResults(data.products);
          }
        })
        .catch((err) => {
          if (err?.name !== "AbortError") {
            console.warn("Header search fetch error:", err);
          }
        });
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const announcements = [
    { text: "Royal Wedding & Groom Couture", link: "/collections/sherwani", linkText: "Explore Sherwanis" },
    { text: "Bespoke Tailoring & Worldwide Express Delivery", link: null },
    { text: "Use code ROYAL10 for 10% Welcome Privileges", link: "/collections/mens-wear", linkText: "Shop Collection" },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    const handleOpenSearch = () => setIsSearchOpen(true);
    window.addEventListener("alsh:open-search", handleOpenSearch);
    return () => window.removeEventListener("alsh:open-search", handleOpenSearch);
  }, []);

  useEffect(() => {
    let lastScrollTop = 0;
    const delta = 5;

    const handleScroll = () => {
      const st = window.scrollY;
      const headerEl = document.getElementById("header");
      const navbarHeight = headerEl ? headerEl.offsetHeight : 80;

      if (st > navbarHeight) {
        if (st > lastScrollTop + delta) {
          // Scrolling down
          setHeaderTop(`-${navbarHeight}px`);
        } else if (st < lastScrollTop - delta) {
          // Scrolling up
          setHeaderTop("0px");
          setIsSticky(true);
        }
      } else {
        setHeaderTop(undefined);
        setIsSticky(false);
      }
      lastScrollTop = st;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const activeAnnouncement = announcements[announcementIndex];

  return (
    <>
      {/* Top Bar matching index.html lines 832-866 (only on homepage or when at top) */}
      {isHomePage && (
        <div className="tf-top-bar bg_white line">
          <div className="px_15 lg-px_40">
            <div className="tf-top-bar_wrap grid-3 gap-30 align-items-center">
              {/* Social Icons */}
              <ul className="tf-top-bar_item tf-social-icon d-flex gap-10">
                <li>
                  <a
                    href="https://www.instagram.com/alsh_designer/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="box-icon w_28 round social-instagram bg_line"
                    aria-label="Instagram"
                  >
                    <i className="icon fs-12 icon-instagram" />
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                      "Hello Alsh Designer! I would like to connect with your bespoke concierge."
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="box-icon w_28 round bg_line"
                    aria-label="WhatsApp Concierge"
                    title="WhatsApp Concierge"
                  >
                    <i className="icon fs-12 icon-phone" />
                  </a>
                </li>
              </ul>

              {/* Center Rotating Text Slider */}
              <div className="text-center overflow-hidden" style={{ minHeight: "24px" }}>
                <p
                  className="top-bar-text fw-5"
                  key={announcementIndex}
                  style={{ animation: "fadeIn 0.5s ease", margin: 0 }}
                >
                  {activeAnnouncement.text}{" "}
                  {activeAnnouncement.link && (
                    <Link
                      href={activeAnnouncement.link}
                      title={activeAnnouncement.linkText || "Shop now"}
                      className="tf-btn btn-line"
                    >
                      {activeAnnouncement.linkText}
                      <i className="icon icon-arrow1-top-left" />
                    </Link>
                  )}
                </p>
              </div>

              {/* Empty 3rd column for precise grid balance */}
              <div className="d-none d-md-block" />
            </div>
          </div>
        </div>
      )}

      {/* Main Header Container matching HTML templates */}
      <header
        id="header"
        className={`header-default ${isHomePage ? "header-absolute" : ""} ${isSticky ? "header-bg" : ""}`}
        style={headerTop !== undefined ? { top: headerTop, transition: "top 0.3s ease" } : undefined}
      >
        <div className="px_15 lg-px_40">
          <div className="row wrapper-header align-items-center">
            {/* Mobile Hamburger */}
            <div className="col-md-4 col-3 tf-lg-hidden">
              <button
                type="button"
                onClick={onOpenMobileMenu}
                aria-label="Open Mobile Menu"
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer" }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="16" viewBox="0 0 24 16" fill="none">
                  <path
                    d="M2.00056 2.28571H16.8577C17.1608 2.28571 17.4515 2.16531 17.6658 1.95098C17.8802 1.73665 18.0006 1.44596 18.0006 1.14286C18.0006 0.839753 17.8802 0.549063 17.6658 0.334735C17.4515 0.120408 17.1608 0 16.8577 0H2.00056C1.69745 0 1.40676 0.120408 1.19244 0.334735C0.978109 0.549063 0.857702 0.839753 0.857702 1.14286C0.857702 1.44596 0.978109 1.73665 1.19244 1.95098C1.40676 2.16531 1.69745 2.28571 2.00056 2.28571ZM0.857702 8C0.857702 7.6969 0.978109 7.40621 1.19244 7.19188C1.40676 6.97755 1.69745 6.85714 2.00056 6.85714H22.572C22.8751 6.85714 23.1658 6.97755 23.3801 7.19188C23.5944 7.40621 23.7148 7.6969 23.7148 8C23.7148 8.30311 23.5944 8.59379 23.3801 8.80812C23.1658 9.02245 22.8751 9.14286 22.572 9.14286H2.00056C1.69745 9.14286 1.40676 9.02245 1.19244 8.80812C0.978109 8.59379 0.857702 8.30311 0.857702 8ZM0.857702 14.8571C0.857702 14.554 0.978109 14.2633 1.19244 14.049C1.40676 13.8347 1.69745 13.7143 2.00056 13.7143H12.2863C12.5894 13.7143 12.8801 13.8347 13.0944 14.049C13.3087 14.2633 13.4291 14.554 13.4291 14.8571C13.4291 15.1602 13.3087 15.4509 13.0944 15.6653C12.8801 15.8796 12.5894 16 12.2863 16H2.00056C1.69745 16 1.40676 15.8796 1.19244 15.6653C0.978109 15.4509 0.857702 15.1602 0.857702 14.8571Z"
                    fill="currentColor"
                  />
                </svg>
              </button>
            </div>

            {/* Brand Logo */}
            <div className="col-xl-3 col-md-4 col-6">
              <Link href="/" className="logo-header" style={{ display: "inline-flex", alignItems: "center" }}>
                <Image
                  src="/images/logo.png"
                  alt="Alsh Designer"
                  className="logo"
                  width={160}
                  height={54}
                  priority
                  style={{ height: "54px", width: "auto", maxWidth: "none", objectFit: "contain" }}
                />
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <div className="col-xl-6 tf-md-hidden">
              <nav className="box-navigation text-center">
                <ul className="box-nav-ul d-flex align-items-center justify-content-center gap-30">
                  <li className="menu-item">
                    <Link href="/" className="item-link">
                      Home
                    </Link>
                  </li>

                  <li className="menu-item position-relative">
                    <Link href="/collections/mens-wear" className="item-link">
                      Mens Wear<i className="icon icon-arrow-down" />
                    </Link>
                    <div className="sub-menu submenu-default">
                      <ul className="menu-list">
                        {categories.map((cat) => (
                          <li key={cat.id || cat.slug}>
                            <Link href={`/collections/${cat.slug}`} className="menu-link-text link text_black-2">
                              {cat.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>

                  <li className="menu-item">
                    <Link href="/collections/sale" className="item-link menu-sale-highlight">
                      <span className="sale-text-wrapper">
                        <span>Royal Sale</span>
                        <span className="menu-sale-badge">HOT 🔥</span>
                      </span>
                    </Link>
                  </li>

                  <li className="menu-item">
                    <Link href="/about" className="item-link">
                      About
                    </Link>
                  </li>

                  <li className="menu-item">
                    <Link href="/faq" className="item-link">
                      FAQ
                    </Link>
                  </li>

                  <li className="menu-item">
                    <Link href="/contact" className="item-link">
                      Contact Us
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            {/* Nav Action Icons matching index.html lines 923-936 */}
            <div className="col-xl-3 col-md-4 col-3">
              <ul className="nav-icon d-flex justify-content-end align-items-center gap-20">
                {/* Search Icon */}
                <li className="nav-search">
                  <a
                    href="#canvasSearch"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsSearchOpen(true);
                    }}
                    className="nav-icon-item"
                    aria-label="Search"
                  >
                    <i className="icon icon-search" />
                  </a>
                </li>

                {/* Account Icon / Logged-in Profile Dropdown */}
                <li className="nav-account position-relative">
                  {session?.user ? (
                    <div className="position-relative">
                      <button
                        type="button"
                        onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                        className="nav-icon-item border-0 bg-transparent p-0 d-flex align-items-center"
                        aria-label="User Account"
                        style={{ cursor: "pointer" }}
                      >
                        {session.user.image && !avatarError ? (
                          <Image
                            src={session.user.image}
                            alt={session.user.name || "User"}
                            width={32}
                            height={32}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarError(true)}
                            style={{
                              width: "32px",
                              height: "32px",
                              borderRadius: "50%",
                              border: "1.5px solid #d4af37",
                              objectFit: "cover",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "32px",
                              height: "32px",
                              borderRadius: "50%",
                              backgroundColor: "#d4af37",
                              color: "#000",
                              fontWeight: 700,
                              fontSize: "13px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {(session.user.name || "A")[0].toUpperCase()}
                          </div>
                        )}
                      </button>

                      {/* Dropdown Menu */}
                      {isUserMenuOpen && (
                        <div
                          className="position-absolute end-0 mt-2 py-2 rounded shadow-lg"
                          style={{
                            minWidth: "240px",
                            backgroundColor: "#ffffff",
                            border: "1px solid rgba(212, 175, 55, 0.3)",
                            zIndex: 1100,
                            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                          }}
                        >
                          <div className="px-3 py-3 border-bottom d-flex align-items-center gap-3">
                            {session.user.image && !avatarError ? (
                              <Image
                                src={session.user.image}
                                alt={session.user.name || "User"}
                                width={40}
                                height={40}
                                referrerPolicy="no-referrer"
                                style={{
                                  width: "40px",
                                  height: "40px",
                                  borderRadius: "50%",
                                  border: "1.5px solid #d4af37",
                                  objectFit: "cover",
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: "40px",
                                  height: "40px",
                                  borderRadius: "50%",
                                  backgroundColor: "#d4af37",
                                  color: "#000",
                                  fontWeight: 700,
                                  fontSize: "16px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {(session.user.name || "A")[0].toUpperCase()}
                              </div>
                            )}
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div className="fw-6 fs-14 text-dark text-truncate">
                                {session.user.name || "Royal Guest"}
                              </div>
                              <div className="fs-12 text-muted text-truncate">
                                {session.user.email}
                              </div>
                              {/* {(session.user as { role?: string }).role === "ADMIN" && (
                                <span
                                  className="badge mt-1"
                                  style={{
                                    backgroundColor: "#d4af37",
                                    color: "#000",
                                    fontSize: "10px",
                                    fontWeight: 700,
                                  }}
                                >
                                  👑 ATELIER ADMIN
                                </span>
                              )} */}
                            </div>
                          </div>

                          <Link
                            href="/account"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="dropdown-item px-3 py-2 fs-13 d-flex align-items-center gap-2 text-dark fw-6"
                          >
                            <span>👤</span> My Royal Profile & Measurements
                          </Link>

                          {(session.user as { role?: string }).role === "ADMIN" && (
                            <Link
                              href="/admin"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="dropdown-item px-3 py-2 fs-13 d-flex align-items-center gap-2 text-dark fw-6"
                              style={{ backgroundColor: "rgba(212, 175, 55, 0.1)" }}
                            >
                               Admin  Dashboard
                            </Link>
                          )}

                          <Link
                            href="/wishlist"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="dropdown-item px-3 py-2 fs-13 text-dark d-block"
                          >
                           Wishlist
                          </Link>

                          <Link
                            href="/view-cart"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="dropdown-item px-3 py-2 fs-13 text-dark d-block"
                          >
                            My Shopping Bag
                          </Link>

                          <div className="border-top my-1" />

                          <button
                            type="button"
                            onClick={() => {
                              setIsUserMenuOpen(false);
                              signOut({ callbackUrl: "/" });
                            }}
                            className="dropdown-item px-3 py-2 fs-13 text-danger border-0 bg-transparent w-100 text-start"
                            style={{ cursor: "pointer" }}
                          >
                            Sign Out
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link href="/login" className="nav-icon-item" aria-label="Account">
                      <i className="icon icon-account" />
                    </Link>
                  )}
                </li>

                {/* Wishlist Icon with count */}
                <li className="nav-wishlist">
                  <Link href="/wishlist" className="nav-icon-item" aria-label="Wishlist">
                    <i className="icon icon-heart" />
                    <span className="count-box">{wishlistCount}</span>
                  </Link>
                </li>

                {/* Shopping Bag Icon with count */}
                <li className="nav-cart">
                  <a
                    href="#shoppingCart"
                    onClick={(e) => {
                      e.preventDefault();
                      if (onOpenCart) onOpenCart();
                    }}
                    className="nav-icon-item"
                    aria-label="Shopping Bag"
                  >
                    <i className="icon icon-bag" />
                    <span className="count-box">{cartCount}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </header>

      {/* Search Canvas matching index.html lines 3079-3160 */}
      {isSearchOpen && (
        <>
          <div
            className="offcanvas-backdrop fade show"
            onClick={() => setIsSearchOpen(false)}
            style={{ zIndex: 1045 }}
          />
          <div
            className="offcanvas offcanvas-end canvas-search show"
            id="canvasSearch"
            style={{ visibility: "visible", zIndex: 1050 }}
            aria-modal="true"
            role="dialog"
          >
            <div className="canvas-wrapper">
              <header className="tf-search-head">
                <div className="title fw-5">
                  Search our site
                  <div className="close" onClick={() => setIsSearchOpen(false)} style={{ cursor: "pointer" }}>
                    <span className="icon-close icon-close-popup" />
                  </div>
                </div>
                <div className="tf-search-sticky">
                  <form className="tf-mini-search-frm" onSubmit={(e) => e.preventDefault()}>
                    <fieldset className="text">
                      <input
                        type="text"
                        placeholder="Search sherwanis, tuxedos, fabrics..."
                        name="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                      />
                    </fieldset>
                    <button type="submit" aria-label="Submit search">
                      <i className="icon-search" />
                    </button>
                  </form>
                </div>
              </header>

              <div className="canvas-body p-0">
                <div className="tf-search-content">
                  {searchResults.length > 0 ? (
                    <div className="tf-search-results p-3">
                      <div className="tf-search-content-title fw-5 mb-3">
                        Products ({searchResults.length})
                      </div>
                      {searchResults.map((p) => (
                        <div key={p.id} className="tf-loop-item mb-3 d-flex gap-3 align-items-center">
                          <div className="image" style={{ width: "60px", height: "75px", flexShrink: 0, position: "relative" }}>
                            <Link href={`/products/${p.slug}`} onClick={() => setIsSearchOpen(false)}>
                              <Image
                                src={p.images[0] || "/images/logo.png"}
                                alt={p.title}
                                fill
                                sizes="60px"
                                style={{ objectFit: "cover", borderRadius: "4px" }}
                              />
                            </Link>
                          </div>
                          <div className="content">
                            <Link
                              href={`/products/${p.slug}`}
                              onClick={() => setIsSearchOpen(false)}
                              className="fw-6 fs-14 link text_black-2"
                            >
                              {p.title}
                            </Link>
                            <div className="tf-product-info-price">
                              <div className="price fw-6" style={{ color: "#B58428" }}>
                                {formatINR(p.price)}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="tf-cart-hide-has-results">
                      <div className="tf-col-quicklink">
                        <div className="tf-search-content-title fw-5">Quick link</div>
                        <ul className="tf-quicklink-list">
                          <li className="tf-quicklink-item">
                            <Link href="/collections/sherwani" onClick={() => setIsSearchOpen(false)}>
                              Sherwanis
                            </Link>
                          </li>
                          <li className="tf-quicklink-item">
                            <Link href="/collections/tuxedo-sets" onClick={() => setIsSearchOpen(false)}>
                              Tuxedos &amp; Suits
                            </Link>
                          </li>
                          <li className="tf-quicklink-item">
                            <Link href="/collections/indo-western" onClick={() => setIsSearchOpen(false)}>
                              Indo Western
                            </Link>
                          </li>
                          <li className="tf-quicklink-item">
                            <Link href="/collections/bandi-sets" onClick={() => setIsSearchOpen(false)}>
                              Bandi Sets
                            </Link>
                          </li>
                          <li className="tf-quicklink-item">
                            <Link href="/collections/sale" onClick={() => setIsSearchOpen(false)}>
                              Hot Sale 🔥
                            </Link>
                          </li>
                        </ul>
                      </div>

                      <div className="tf-col-content">
                        <div className="tf-search-content-title fw-5">Need some inspiration?</div>
                        <div className="tf-search-hidden-inner">
                          {inspirationProducts.slice(0, 3).map((item) => (
                            <div key={item.id} className="tf-loop-item">
                              <div className="image" style={{ position: "relative" }}>
                                <Link href={`/products/${item.slug}`} onClick={() => setIsSearchOpen(false)}>
                                  <Image
                                    src={item.images[0] || "/images/logo.png"}
                                    alt={item.title}
                                    width={60}
                                    height={75}
                                    style={{ width: "100%", height: "auto", objectFit: "cover" }}
                                  />
                                </Link>
                              </div>
                              <div className="content">
                                <Link href={`/products/${item.slug}`} onClick={() => setIsSearchOpen(false)}>
                                  {item.title}
                                </Link>
                                <div className="tf-product-info-price">
                                  <div className="price fw-6">{formatINR(item.price)}</div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
