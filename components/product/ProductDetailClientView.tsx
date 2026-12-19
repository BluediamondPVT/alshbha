"use client";

import React, { useState, useEffect } from "react";
import { Product } from "@/lib/catalog";
import { useCartStore, buildWhatsAppSingleItemUrl } from "@/lib/cartStore";
import { useWishlistStore } from "@/lib/wishlistStore";
import { useMounted } from "@/lib/useMounted";

// Modular Section Components
import ProductBreadcrumb from "@/components/product/ProductBreadcrumb";
import ProductGallery from "@/components/product/ProductGallery";
import ProductZoomPane from "@/components/product/ProductZoomPane";
import ProductInfo from "@/components/product/ProductInfo";
import StickyATCBar from "@/components/product/StickyATCBar";
import ProductTabs from "@/components/product/ProductTabs";
import RelatedProducts from "@/components/product/RelatedProducts";
import ProductModals from "@/components/product/ProductModals";

interface ProductDetailClientViewProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailClientView({
  product,
  relatedProducts,
}: ProductDetailClientViewProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || "38");
  const [quantity, setQuantity] = useState<number>(1);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const mounted = useMounted();

  const { isInWishlist, toggleItem } = useWishlistStore();

  const isWishlisted = mounted ? isInWishlist(product.id) : false;

  const handleToggleWishlist = () => {
    toggleItem({
      id: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.images?.[0] || "/images/shop/products/sherwani-royal.jpg",
      images: product.images || [],
      sizes: product.sizes || ["38", "40", "42"],
      colors: product.colors,
      badge: product.badge,
      shortDesc: product.shortDesc,
      description: product.description,
      categorySlug: product.category,
      categoryName: product.categoryName,
    });
  };

  // Zoom on Hover states
  const [zoomActive, setZoomActive] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [lensPos, setLensPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Modals state
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const { addItem, openCart } = useCartStore();

  useEffect(() => {
    if (product && product.sizes && product.sizes.length > 0) {
      queueMicrotask(() => {
        setSelectedSize(product.sizes[0]);
      });
    }
  }, [product]);

  // Sticky bar on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 450) {
        setShowStickyBar(true);
      } else {
        setShowStickyBar(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentSize = selectedSize || product.sizes?.[0] || "38";
  const whatsappUrl = buildWhatsAppSingleItemUrl(
    product.title,
    product.price,
    currentSize,
    quantity
  );

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      title: product.title,
      price: product.price,
      size: currentSize,
      qty: quantity,
      image: product.images[0] || "/images/shop/products/sherwani-royal.jpg",
      url: `/products/${product.slug}`,
      color: product.colors?.[0] || "Royal Navy & Gold",
    });
    openCart();
  };

  const updateZoomCoordinates = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX;
    const clientY = e.clientY;
    const xRatio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const yRatio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

    setZoomPos({
      x: xRatio * 100,
      y: yRatio * 100,
    });
    setLensPos({
      x: clientX - rect.left,
      y: clientY - rect.top,
    });
  };

  const handleImageMouseEnter = (img: string, idx: number, e: React.MouseEvent<HTMLAnchorElement>) => {
    setZoomActive(true);
    setZoomImage(img);
    setHoveredIdx(idx);
    updateZoomCoordinates(e);
  };

  const handleImageMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    updateZoomCoordinates(e);
  };

  const handleImageMouseLeave = () => {
    setZoomActive(false);
    setZoomImage(null);
    setHoveredIdx(null);
  };

  return (
    <div className="alsh-product-page">
      {/* 1. Breadcrumbs */}
      <ProductBreadcrumb
        category={product.category}
        categoryName={product.categoryName}
        title={product.title}
      />

      {/* 2. Main Product Showcase */}
      <section className="flat-spacing-4 pt_0">
        <div className="container">
          <div className="row">
            {/* Left Column: Gallery */}
            <div className="col-md-6">
              <div className="tf-product-media-wrap sticky-top">
                <ProductGallery
                  images={product.images}
                  title={product.title}
                  zoomActive={zoomActive}
                  hoveredIdx={hoveredIdx}
                  lensPos={lensPos}
                  onMouseEnterImage={handleImageMouseEnter}
                  onMouseMoveImage={handleImageMouseMove}
                  onMouseLeaveImage={handleImageMouseLeave}
                />
              </div>
            </div>

            {/* Right Column: Info & Zoom Pane */}
            <div className="col-md-6" style={{ position: "relative" }}>
              <div className="tf-product-info-wrap position-relative">
                {/* Floating Zoom Preview Pane */}
                <ProductZoomPane
                  zoomActive={zoomActive}
                  zoomImage={zoomImage}
                  zoomPos={zoomPos}
                />

                {/* Product Purchase Actions & Details */}
                <div className="tf-product-info-list other-image-zoom">
                  <ProductInfo
                    product={product}
                    selectedSize={currentSize}
                    onSelectSize={setSelectedSize}
                    quantity={quantity}
                    onQuantityChange={setQuantity}
                    isWishlisted={isWishlisted}
                    onToggleWishlist={handleToggleWishlist}
                    onAddToCart={handleAddToCart}
                    whatsappUrl={whatsappUrl}
                    onOpenModal={setActiveModal}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Sticky Bottom Add To Cart Bar */}
        <StickyATCBar
          product={product}
          selectedSize={currentSize}
          onSelectSize={setSelectedSize}
          quantity={quantity}
          onQuantityChange={setQuantity}
          showStickyBar={showStickyBar}
          onAddToCart={handleAddToCart}
          whatsappUrl={whatsappUrl}
        />
      </section>

      {/* 4. Product Details & Reviews Tabs */}
      <ProductTabs product={product} />

      {/* 5. Related Heirloom Pieces Carousel */}
      <RelatedProducts products={relatedProducts} />

      {/* 6. Interactive Popup Modals */}
      <ProductModals
        activeModal={activeModal}
        onCloseModal={() => setActiveModal(null)}
        product={product}
      />
    </div>
  );
}
