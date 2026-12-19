import React from "react";
import prisma from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminCategoriesManager from "@/components/admin/AdminCategoriesManager";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Collections & Categories | Admin Atelier",
};

type CategoryWithCount = Prisma.CategoryGetPayload<{
  include: { _count: { select: { products: true } } };
}>;

export default async function AdminCategoriesPage() {
  let categories: CategoryWithCount[] = [];

  try {
    categories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  } catch (error) {
    console.error("Error loading admin categories:", error);
  }

  return (
    <>
      <AdminHeader
        title="Collections & Categories"
        subtitle="Manage haute couture groom collections, customize banner imagery, and update subtitles"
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
        <AdminCategoriesManager initialCategories={categories} />
      </main>
    </>
  );
}
