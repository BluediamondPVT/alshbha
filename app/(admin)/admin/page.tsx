import React from "react";
import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminAnalyticsDashboard, {
  type AnalyticsOrder,
  type AnalyticsProduct,
} from "@/components/admin/AdminAnalyticsDashboard";
import { formatINR } from "@/lib/cartStore";
import {
  MessageSquare,
  Plus,
  ArrowRight,
  ArrowUpRight,
  Store,
  Film,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  let categoryCount = 0;
  let vipLeadCount = 0;
  let reelCount = 0;
  let analyticsOrders: AnalyticsOrder[] = [];
  let analyticsProducts: AnalyticsProduct[] = [];
  let recentProducts: Array<{
    id: string;
    title: string;
    slug: string;
    categoryName: string;
    price: number;
    inStock: boolean;
    images: string[];
  }> = [];

  try {
    const [cCount, lCount, rCount, products, orders] = await Promise.all([
      prisma.category.count(),
      prisma.vipLead.count(),
      prisma.reel.count({ where: { isActive: true } }),
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          slug: true,
          categoryName: true,
          categorySlug: true,
          price: true,
          inStock: true,
          isFeatured: true,
          images: true,
        },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          orderNumber: true,
          customerName: true,
          city: true,
          totalAmount: true,
          status: true,
          createdAt: true,
          items: {
            select: {
              title: true,
              price: true,
              quantity: true,
              product: {
                select: {
                  categoryName: true,
                },
              },
            },
          },
        },
      }),
    ]);

    categoryCount = cCount;
    vipLeadCount = lCount;
    reelCount = rCount;
    recentProducts = products.slice(0, 5);
    analyticsProducts = products.map((p) => ({
      id: p.id,
      title: p.title,
      categoryName: p.categoryName,
      categorySlug: p.categorySlug,
      price: p.price,
      inStock: p.inStock,
      isFeatured: p.isFeatured,
    }));
    analyticsOrders = orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      city: o.city,
      totalAmount: o.totalAmount,
      status: o.status,
      createdAt: o.createdAt.toISOString(),
      items: o.items.map((item) => ({
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        categoryName: item.product?.categoryName || "Bespoke Couture",
      })),
    }));
  } catch (error) {
    console.error("Error loading admin dashboard stats:", error);
  }

  return (
    <>
      <AdminHeader
        title="Dashboard Overview"
      />

      <main style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: "24px", overflowY: "auto" }}>
        {/* Comprehensive Revenue, Order & Inventory Analytics Graphs */}
        <AdminAnalyticsDashboard
          orders={analyticsOrders}
          products={analyticsProducts}
          categoryCount={categoryCount}
          vipLeadCount={vipLeadCount}
          reelCount={reelCount}
        />

        {/* Quick Actions & Recent Pieces */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>
          {/* Recent Products Table */}
          <div
            className="neu-card"
            style={{
              padding: "22px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
              <div>
                <h2 style={{ fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)", margin: 0 }}>
                  Recently Cataloged Pieces
                </h2>
                <p style={{ fontSize: "12px", color: "var(--neu-text-secondary)", margin: "4px 0 0 0" }}>
                  Latest bespoke garments stored in Neon PostgreSQL
                </p>
              </div>
              <Link
                href="/admin/products"
                className="neu-btn"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "12px",
                  color: "var(--neu-gold)",
                  textDecoration: "none",
                  fontWeight: 600,
                  padding: "6px 12px",
                }}
              >
                <span>All Products</span>
                <ArrowRight size={13} strokeWidth={2.2} />
              </Link>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {recentProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "14px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    background: "var(--neu-inset-bg)",
                    border: "1px solid var(--neu-border)",
                  }}
                >
                  <Image
                    src={p.images?.[0] || "/images/logo.png"}
                    alt={p.title}
                    width={44}
                    height={52}
                    style={{
                      width: "44px",
                      height: "52px",
                      objectFit: "cover",
                      borderRadius: "6px",
                      border: "1px solid var(--neu-border)",
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: "14px", color: "var(--neu-text-primary)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>
                      {p.title}
                    </div>
                    <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
                      {p.categoryName}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontWeight: 700, fontSize: "14px", color: "var(--neu-gold)" }}>
                      {formatINR(p.price)}
                    </div>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                        fontSize: "11px",
                        padding: "2px 9px",
                        borderRadius: "12px",
                        background: p.inStock ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                        color: p.inStock ? "#16a34a" : "#dc2626",
                        marginTop: "4px",
                        border: `1px solid ${p.inStock ? "rgba(34, 197, 94, 0.25)" : "rgba(239, 68, 68, 0.25)"}`,
                      }}
                    >
                      <span
                        style={{
                          width: "6px",
                          height: "6px",
                          borderRadius: "50%",
                          backgroundColor: p.inStock ? "#16a34a" : "#dc2626",
                        }}
                      />
                      <span>{p.inStock ? "In Stock" : "Sold Out"}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div
            className="neu-card"
            style={{
              padding: "22px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div>
              <h2 style={{ fontSize: "16px", fontWeight: 700, color: "var(--neu-text-primary)", margin: 0 }}>
                Quick Atelier Actions
              </h2>
              <p style={{ fontSize: "12px", color: "var(--neu-text-secondary)", margin: "4px 0 0 0" }}>
                Shortcuts for atelier management &amp; media operations
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "6px" }}>
              {/* Hero Gold Action */}
              <Link
                href="/admin/products"
                className="neu-btn-gold"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "11px 14px",
                  textDecoration: "none",
                  fontSize: "13px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <Plus size={16} strokeWidth={2.4} />
                  <span>Add New Royal Piece</span>
                </div>
                <ArrowRight size={15} strokeWidth={2.2} />
              </Link>

              {/* Action 2: View WhatsApp Leads */}
              <Link
                href="/admin/leads"
                className="neu-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "11px 14px",
                  textDecoration: "none",
                  fontWeight: 500,
                  fontSize: "13px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    className="neu-icon-well"
                    style={{
                      width: "28px",
                      height: "28px",
                      color: "#16a34a",
                    }}
                  >
                    <MessageSquare size={14} strokeWidth={2} />
                  </div>
                  <span>View WhatsApp Leads</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} />
              </Link>

              {/* Action 3: Manage Instagram Reels */}
              <Link
                href="/admin/reels"
                className="neu-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "11px 14px",
                  textDecoration: "none",
                  fontWeight: 500,
                  fontSize: "13px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    className="neu-icon-well"
                    style={{
                      width: "28px",
                      height: "28px",
                      color: "#e1306c",
                    }}
                  >
                    <Film size={14} strokeWidth={2} />
                  </div>
                  <span>Manage Instagram Reels</span>
                </div>
                <ArrowRight size={15} strokeWidth={2} />
              </Link>

              {/* Action 4: Open Storefront */}
              <Link
                href="/"
                target="_blank"
                className="neu-btn"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "11px 14px",
                  textDecoration: "none",
                  fontWeight: 500,
                  fontSize: "13px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    className="neu-icon-well"
                    style={{
                      width: "28px",
                      height: "28px",
                      color: "var(--neu-text-primary)",
                    }}
                  >
                    <Store size={14} strokeWidth={2} />
                  </div>
                  <span>Open Customer Storefront</span>
                </div>
                <ArrowUpRight size={15} strokeWidth={2} />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
