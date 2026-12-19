import React from "react";
import prisma from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminLeadsManager, { VipLeadItem } from "@/components/admin/AdminLeadsManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VIP Leads & Phone Numbers | Admin Atelier",
};

export default async function AdminLeadsPage() {
  let leads: VipLeadItem[] = [];

  try {
    const rawLeads = await prisma.vipLead.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    leads = rawLeads.map((item) => ({
      id: String(item.id),
      phone: String(item.phone),
      source: String(item.source || "homepage_popup"),
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : new Date().toISOString(),
    }));
  } catch (error) {
    console.error("Error loading VIP leads for admin:", error);
  }

  return (
    <>
      <AdminHeader
        title="VIP Customer Leads"
        subtitle="Manage captured mobile numbers and initiate direct WhatsApp clienteling"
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
        <AdminLeadsManager initialLeads={leads} />
      </main>
    </>
  );
}
