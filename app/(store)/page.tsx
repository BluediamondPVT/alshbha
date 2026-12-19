import React from "react";
import prisma from "@/lib/prisma";
import { getAllProducts, getAllCategories, type Product } from "@/lib/catalog";
import CoutureHero from "@/components/home/CoutureHero";
import { getHeroConfig } from "@/lib/db/hero";
import { DEFAULT_HERO_CONFIG, type HeroConfig } from "@/lib/heroConfig";
import MarqueeTicker from "@/components/home/MarqueeTicker";
import CategoryGrid, { type DynamicCategoryItem } from "@/components/home/CategoryGrid";
import ShopCollectionBanner from "@/components/home/ShopCollectionBanner";
import BestSellerGrid from "@/components/home/BestSellerGrid";
import LookbookSection from "@/components/home/LookbookSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import CountdownBanner from "@/components/home/CountdownBanner";
import ShopGram, { ReelItem } from "@/components/home/ShopGram";

export const revalidate = 3600;

export default async function Home() {
  let reels: ReelItem[] = [];
  let products: Product[] = [];
  let categories: DynamicCategoryItem[] = [];
  let heroConfig: HeroConfig = DEFAULT_HERO_CONFIG;

  try {
    [reels, products, categories, heroConfig] = await Promise.all([
      prisma.reel.findMany({
        where: { isActive: true },
        orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
        include: {
          product: {
            select: {
              id: true,
              slug: true,
              title: true,
              price: true,
              images: true,
            },
          },
        },
      }),
      getAllProducts(),
      getAllCategories(),
      getHeroConfig(),
    ]);
  } catch (error) {
    console.error("Error loading homepage data:", error);
  }

  return (
    <main>
      {/* Haute Couture Interactive Embroidery Zoom Hero */}
      <CoutureHero initialConfig={heroConfig} />

      {/* Royal Marquee Ticker */}
      <MarqueeTicker />

      {/* Shop by Categories & Groom's Edit */}
      <CategoryGrid initialCategories={categories} />

      {/* Wedding Special - Regal Elegance For The Groom Banner */}
      <ShopCollectionBanner />

      {/* Royal Groom Collection (Best Sellers with Live Cart & Quick Add) */}
      <BestSellerGrid initialProducts={products} />

      {/* Interactive Shop the Look Lookbook with Hotspots */}
      <LookbookSection />

      {/* Royal Patrons Testimonials */}
      <TestimonialsSection />

      {/* Bespoke Offers Countdown Banner */}
      <CountdownBanner />

      {/* Atelier Instagram Runway Showcase */}
      <ShopGram initialReels={reels} />
    </main>
  );
}
