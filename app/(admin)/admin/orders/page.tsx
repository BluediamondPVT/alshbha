import React from "react";
import prisma from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminOrdersManager from "@/components/admin/AdminOrdersManager";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "WhatsApp Orders & Leads | Admin Atelier",
};

type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;

export default async function AdminOrdersPage() {
  let orders: OrderWithItems[] = [];

  try {
    orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
    });
  } catch (error) {
    console.error("Error loading admin orders:", error);
  }

  return (
    <>
      <AdminHeader
        title="WhatsApp Orders & Leads"
        subtitle="Manage bespoke groom inquiries, customer measurements, and update stitching/delivery status"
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
        <AdminOrdersManager initialOrders={orders} />
      </main>
    </>
  );
}
