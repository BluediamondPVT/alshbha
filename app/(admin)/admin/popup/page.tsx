import React from "react";
import prisma from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminPopupManager from "@/components/admin/AdminPopupManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIP Popup Banner | Admin Atelier",
};

export default async function AdminPopupPage() {
  let settings = {
    popupImage: "/images/item/banner-newleter.jpg",
    popupTitle: "Don't miss out",
    popupSubtitle: "Be the first one to get the new product at early bird prices.",
    popupActive: true,
  };

  try {
    const dbSettings = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });

    if (dbSettings) {
      settings = {
        popupImage: dbSettings.popupImage || "/images/item/banner-newleter.jpg",
        popupTitle: dbSettings.popupTitle || "Don't miss out",
        popupSubtitle: dbSettings.popupSubtitle || "Be the first one to get the new product at early bird prices.",
        popupActive: dbSettings.popupActive ?? true,
      };
    }
  } catch (error) {
    console.error("Error loading popup settings for admin:", error);
  }

  return (
    <>
      <AdminHeader
        title="VIP Early Bird Popup Banner"
        subtitle="Upload custom photoshoot photography to Cloudflare R2 and manage the homepage welcome modal"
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
        <AdminPopupManager initialSettings={settings} />
      </main>
    </>
  );
}
