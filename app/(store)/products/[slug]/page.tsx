import React from "react";
import { notFound } from "next/navigation";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import ProductDetailClientView from "@/components/product/ProductDetailClientView";
import type { Metadata } from "next";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Bespoke Creation | Alsh Designer",
      description: "Handcrafted royal groom wear.",
    };
  }

  return {
    title: `${product.title} | Alsh Designer Atelier`,
    description: product.shortDesc || product.description,
    openGraph: {
      title: product.title,
      description: product.shortDesc,
      images: product.images?.[0] ? [{ url: product.images[0] }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.slug,
    product.category,
    4
  );

  return (
    <>
      <link rel="stylesheet" href="/css/drift-basic.min.css" />
      <ProductDetailClientView
        product={product}
        relatedProducts={relatedProducts}
      />
    </>
  );
}
