import React from "react";
import { getCategoryMeta, getProductsByCategory } from "@/lib/catalog";
import CollectionClientView from "@/components/collection/CollectionClientView";
import type { Metadata } from "next";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const categoryMeta = await getCategoryMeta(slug);
  const title = categoryMeta?.title || slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

  return {
    title: `${title} | Alsh Designer Haute Couture`,
    description: categoryMeta?.subtitle || `Explore the royal handcrafted ${title} collection.`,
  };
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;

  const [categoryMeta, rawProducts] = await Promise.all([
    getCategoryMeta(slug),
    getProductsByCategory(slug),
  ]);

  const resolvedMeta = categoryMeta || {
    title: slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()),
    subtitle: "Handcrafted royal luxury menswear tailored with fine fabric.",
    bannerImg: "/images/shop/file/lookbook-sherwani.jpg",
  };

  return (
    <CollectionClientView
      slug={slug}
      categoryMeta={resolvedMeta}
      rawProducts={rawProducts}
    />
  );
}
