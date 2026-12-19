import React from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminHeroManager from "@/components/admin/AdminHeroManager";
import { getHeroConfig } from "@/lib/db/hero";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Hero Showcase Studio | Admin Atelier",
};

export default async function AdminHeroPage() {
  const heroConfig = await getHeroConfig();

  return (
    <>
      <AdminHeader
        title="Hero Showcase Studio"
        subtitle="Customize homepage background, garment cutout, and click-to-tag embroidery zoom points"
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
        <AdminHeroManager initialConfig={heroConfig} />
      </main>
    </>
  );
}
