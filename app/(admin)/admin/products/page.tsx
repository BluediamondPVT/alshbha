import React from "react";
import prisma from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminProductsManager from "@/components/admin/AdminProductsManager";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Products & Pieces Catalog | Admin Atelier",
};

type ProductWithCategory = Prisma.ProductGetPayload<{
  include: { category: { select: { name: true; slug: true } } };
}>;
type CategoryOption = { id: string; name: string; slug: string };

export default async function AdminProductsPage() {
  let products: ProductWithCategory[] = [];
  let categories: CategoryOption[] = [];

  try {
    [products, categories] = await Promise.all([
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          category: {
            select: { name: true, slug: true },
          },
        },
      }),
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
    ]);
  } catch (error) {
    console.error("Error loading admin products:", error);
  }

  return (
    <>
      <AdminHeader
        title="Products & Haute Couture Catalog"
        subtitle="Manage bespoke groom ensembles, adjust prices, toggle live store availability, and upload high-res imagery"
      />

      <main
        style={{
          padding: "20px 24px",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
          overflowY: "auto",
        }}
      >
        <AdminProductsManager
          initialProducts={products}
          categories={categories}
        />
      </main>
    </>
  );
}
