import React from "react";
import prisma from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminReelsManager from "@/components/admin/AdminReelsManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Instagram & Shoppable Reels | Admin Atelier",
};

export default async function AdminReelsPage() {
  const [reels, products] = await Promise.all([
    prisma.reel.findMany({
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
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        images: true,
      },
    }),
  ]);

  return (
    <>
      <AdminHeader
        title="Instagram & Shoppable Reels"
        subtitle="Curate real videos & reels from @alsh_designer for the customer storefront"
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
        <AdminReelsManager initialReels={reels} products={products} />
      </main>
    </>
  );
}
