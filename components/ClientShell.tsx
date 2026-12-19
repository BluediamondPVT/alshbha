"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Header from "./Header";
import Footer from "./Footer";
import RoyalCursor from "./RoyalCursor";
import MobileNav from "./MobileNav";
import MobileShopDrawer from "./MobileShopDrawer";
import CartDrawer from "./CartDrawer";
import NewsletterPopup from "./NewsletterPopup";
import ToolbarBottom from "./ToolbarBottom";
import { useCartStore } from "@/lib/cartStore";
import { useWishlistStore } from "@/lib/wishlistStore";
import { useMounted } from "@/lib/useMounted";

export default function ClientShell({ children }: { children: React.ReactNode }) {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [isShopDrawerOpen, setIsShopDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const mounted = useMounted();
  const { openCart, getTotalCount } = useCartStore();
  const wishlistItems = useWishlistStore((state) => state.items);
  const syncWithServer = useWishlistStore((state) => state.syncWithServer);
  const resetSync = useWishlistStore((state) => state.resetSync);
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "authenticated" && session?.user?.id) {
      syncWithServer(session.user.id);
    } else if (status === "unauthenticated") {
      resetSync();
    }
  }, [status, session?.user?.id, syncWithServer, resetSync]);

  const cartCount = mounted ? getTotalCount() : 0;
  const wishlistCount = mounted ? wishlistItems.length : 0;

  return (
    <>
      <style>{`
        #wrapper {
          padding-bottom: 72px;
        }
      `}</style>
      <RoyalCursor />
      <Header
        onOpenMobileMenu={() => setIsMobileNavOpen(true)}
        isSearchOpen={isSearchOpen}
        onOpenSearch={() => setIsSearchOpen(true)}
        onCloseSearch={() => setIsSearchOpen(false)}
        onOpenCart={openCart}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />
      <MobileNav isOpen={isMobileNavOpen} onClose={() => setIsMobileNavOpen(false)} />
      <MobileShopDrawer isOpen={isShopDrawerOpen} onClose={() => setIsShopDrawerOpen(false)} />
      <div id="wrapper">{children}</div>
      <Footer />
      <CartDrawer />
      <NewsletterPopup />
      <ToolbarBottom
        onOpenMobileMenu={() => setIsMobileNavOpen(true)}
        onOpenShopMenu={() => setIsShopDrawerOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={openCart}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />
    </>
  );
}
