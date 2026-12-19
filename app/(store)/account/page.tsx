"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { formatINR, WHATSAPP_PHONE } from "@/lib/cartStore";
import {
  ShoppingBag,
  FileText,
  MessageCircle,
  MessageSquare,
  ExternalLink,
  Clock,
  CheckCircle2,
  Truck,
  Scissors,
  ArrowRight,
  Loader2,
  Package,
  Crown,
  Heart,
  LayoutDashboard,
  LogOut,
  Sparkles,
  User,
} from "lucide-react";

interface UserOrderItem {
  id: string;
  title: string;
  size?: string | null;
  color?: string | null;
  price: number;
  quantity: number;
  image?: string | null;
}

interface UserOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone: string;
  address?: string | null;
  city?: string | null;
  totalAmount: number;
  status: string;
  notes?: string | null;
  createdAt: string;
  items: UserOrderItem[];
}

export default function AccountPage() {
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState<"overview" | "orders">("overview");

  // Orders State
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    let active = true;
    (async () => {
      if (active) setLoadingOrders(true);
      try {
        const res = await fetch("/api/orders");
        const data = await res.json();
        if (active && data?.success && Array.isArray(data.orders)) {
          setOrders(data.orders);
        }
      } catch (err) {
        console.error("Error loading user orders:", err);
      } finally {
        if (active) setLoadingOrders(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [session]);

  if (status === "loading") {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "#d4af37", fontSize: "16px", fontWeight: 600, letterSpacing: "1px" }}>
          Loading Royal Profile...
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="container" style={{ padding: "100px 16px", textAlign: "center", maxWidth: "600px" }}>
        <span style={{ fontSize: "48px" }}>👑</span>
        <h2 style={{ fontSize: "28px", fontWeight: 700, margin: "16px 0 8px 0", color: "#171513" }}>
          Atelier Account Access
        </h2>
        <p style={{ color: "#777", marginBottom: "28px" }}>
          Please sign in to access your order inquiries, atelier profile, and saved royal heirlooms.
        </p>
        <Link
          href="/login"
          className="tf-btn btn-fill radius-3"
          style={{
            backgroundColor: "#171513",
            borderColor: "#171513",
            padding: "12px 32px",
            display: "inline-block",
          }}
        >
          Sign In with Google
        </Link>
      </div>
    );
  }

  const isAdmin = (session.user as { role?: string }).role === "ADMIN";

  return (
    <div style={{ backgroundColor: "#faf8f5", minHeight: "90vh", paddingBottom: "80px" }}>
      {/* Royal Profile Header Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #171513 0%, #2a241e 100%)",
          color: "#ffffff",
          padding: "60px 16px 50px 16px",
          borderBottom: "1px solid rgba(212, 175, 55, 0.3)",
        }}
      >
        <div className="container" style={{ maxWidth: "1140px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "24px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
              {session.user.image ? (
                <Image
                  src={session.user.image}
                  alt={session.user.name || "User"}
                  width={80}
                  height={80}
                  referrerPolicy="no-referrer"
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    border: "3px solid #d4af37",
                    objectFit: "cover",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    backgroundColor: "#d4af37",
                    color: "#171513",
                    fontWeight: 700,
                    fontSize: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 16px rgba(0,0,0,0.3)",
                  }}
                >
                  {(session.user.name || "A")[0].toUpperCase()}
                </div>
              )}

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                  <h1 style={{ fontSize: "26px", fontWeight: 700, margin: 0, color: "#ffffff", letterSpacing: "0.5px" }}>
                    {session.user.name || "Royal Patron"}
                  </h1>
                  {isAdmin ? (
                    <span
                      style={{
                        backgroundColor: "#d4af37",
                        color: "#171513",
                        padding: "3px 12px",
                        borderRadius: "20px",
                        fontSize: "11px",
                        fontWeight: 700,
                        letterSpacing: "0.5px",
                        textTransform: "uppercase",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <Crown size={12} strokeWidth={2.2} />
                      Atelier Owner
                    </span>
                  ) : (
                    <span
                      style={{
                        backgroundColor: "rgba(212, 175, 55, 0.2)",
                        color: "#d4af37",
                        border: "1px solid rgba(212, 175, 55, 0.4)",
                        padding: "3px 12px",
                        borderRadius: "20px",
                        fontSize: "11px",
                        fontWeight: 600,
                        letterSpacing: "0.5px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "5px",
                      }}
                    >
                      <Sparkles size={12} />
                      Bespoke Patron Member
                    </span>
                  )}
                </div>
                <div style={{ fontSize: "14px", color: "rgba(255,255,255,0.7)", marginTop: "4px" }}>
                  {session.user.email}
                </div>
              </div>
            </div>

            {/* Quick Actions in Header */}
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="btn-gold-action"
                  style={{
                    backgroundColor: "#d4af37",
                    color: "#171513",
                    padding: "10px 20px",
                    borderRadius: "6px",
                    fontSize: "13px",
                    fontWeight: 700,
                    textDecoration: "none",
                    boxShadow: "0 2px 8px rgba(212, 175, 55, 0.3)",
                    transition: "all 0.2s ease",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span>Open Admin Dashboard</span>
                  <ArrowRight size={14} />
                </Link>
              )}
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                style={{
                  backgroundColor: "transparent",
                  color: "rgba(255,255,255,0.85)",
                  border: "1px solid rgba(255,255,255,0.3)",
                  padding: "10px 18px",
                  borderRadius: "6px",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="container" style={{ maxWidth: "1140px", marginTop: "36px" }}>
        {/* Navigation Tabs */}
        <div
          style={{
            display: "flex",
            gap: "8px",
            borderBottom: "1px solid rgba(0,0,0,0.08)",
            marginBottom: "32px",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            style={{
              padding: "12px 24px",
              fontSize: "15px",
              fontWeight: activeTab === "overview" ? 700 : 500,
              color: activeTab === "overview" ? "#b58428" : "#666",
              borderBottom: activeTab === "overview" ? "3px solid #b58428" : "3px solid transparent",
              background: "transparent",
              borderTop: "none",
              borderLeft: "none",
              borderRight: "none",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <LayoutDashboard size={16} strokeWidth={activeTab === "overview" ? 2.2 : 1.8} />
            <span>Atelier Overview</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            style={{
              padding: "12px 24px",
              fontSize: "15px",
              fontWeight: activeTab === "orders" ? 700 : 500,
              color: activeTab === "orders" ? "#b58428" : "#666",
              borderBottom: activeTab === "orders" ? "3px solid #b58428" : "3px solid transparent",
              background: "transparent",
              borderTop: "none",
              borderLeft: "none",
              borderRight: "none",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Package size={16} strokeWidth={activeTab === "orders" ? 2.2 : 1.8} />
            <span>My Orders &amp; Inquiries</span>
            {orders.length > 0 && (
              <span
                style={{
                  backgroundColor: activeTab === "orders" ? "#b58428" : "rgba(0,0,0,0.08)",
                  color: activeTab === "orders" ? "#ffffff" : "#111827",
                  padding: "1px 8px",
                  borderRadius: "10px",
                  fontSize: "11px",
                  fontWeight: 700,
                }}
              >
                {orders.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab 1: Atelier Overview */}
        {activeTab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "24px" }}>
            {/* Admin Privilege Card */}
            {isAdmin && (
              <div
                style={{
                  gridColumn: "1 / -1",
                  background: "linear-gradient(135deg, #171513 0%, #221c17 100%)",
                  borderRadius: "12px",
                  padding: "24px 28px",
                  border: "1px solid rgba(212, 175, 55, 0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: "#ffffff",
                  flexWrap: "wrap",
                  gap: "16px",
                }}
              >
                <div>
                  <div style={{ color: "#d4af37", fontWeight: 700, fontSize: "13px", textTransform: "uppercase", letterSpacing: "1px", display: "flex", alignItems: "center", gap: "6px" }}>
                    <Crown size={15} color="#d4af37" strokeWidth={2.2} />
                    <span>Atelier Control Room Activated</span>
                  </div>
                  <div style={{ fontSize: "18px", fontWeight: 700, marginTop: "4px" }}>
                    Welcome back, Master Designer
                  </div>
                  <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", marginTop: "4px" }}>
                    Manage 33 catalog pieces, upload photos directly to Cloudflare R2, and track WhatsApp leads.
                  </div>
                </div>
                <Link
                  href="/admin"
                  className="btn-gold-action"
                  style={{
                    backgroundColor: "#d4af37",
                    color: "#171513",
                    padding: "12px 24px",
                    borderRadius: "6px",
                    fontWeight: 700,
                    fontSize: "14px",
                    textDecoration: "none",
                    boxShadow: "0 4px 12px rgba(212, 175, 55, 0.3)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "all 0.2s ease",
                  }}
                >
                  <span>Go to Admin Atelier</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}

            {/* Quick Card: Saved Heirlooms */}
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                padding: "28px",
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "12px",
                    backgroundColor: "rgba(212, 175, 55, 0.1)",
                    border: "1px solid rgba(212, 175, 55, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#b58428",
                    marginBottom: "16px",
                  }}
                >
                  <Heart size={22} strokeWidth={1.9} />
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 6px 0", color: "#171513" }}>
                  Saved Heirlooms
                </h3>
                <p style={{ fontSize: "13px", color: "#666", lineHeight: 1.6, margin: 0 }}>
                  View your curated bespoke wedding wishlists and royal ensembles saved for your big day.
                </p>
              </div>
              <Link
                href="/wishlist"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "#b58428",
                  fontWeight: 600,
                  fontSize: "14px",
                  marginTop: "16px",
                  textDecoration: "none",
                }}
              >
                <span>View Wishlist</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* Quick Card: Tailoring Consultations */}
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                padding: "28px",
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "12px",
                    backgroundColor: "rgba(212, 175, 55, 0.1)",
                    border: "1px solid rgba(212, 175, 55, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#b58428",
                    marginBottom: "16px",
                  }}
                >
                  <Package size={22} strokeWidth={1.9} />
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 6px 0", color: "#171513" }}>
                  Orders &amp; Inquiries
                </h3>
                <p style={{ fontSize: "13px", color: "#666", lineHeight: 1.6, margin: 0 }}>
                  Track your bespoke atelier orders, WhatsApp inquiries, and tailoring milestones.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 0,
                  color: "#b58428",
                  fontWeight: 600,
                  fontSize: "14px",
                  marginTop: "16px",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  textAlign: "left",
                }}
              >
                <span>View Orders ({orders.length})</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {/* Quick Card: Concierge Support */}
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                padding: "28px",
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "12px",
                    backgroundColor: "rgba(37, 211, 102, 0.1)",
                    border: "1px solid rgba(37, 211, 102, 0.25)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#25D366",
                    marginBottom: "16px",
                  }}
                >
                  <MessageSquare size={22} strokeWidth={1.9} />
                </div>
                <h3 style={{ fontSize: "18px", fontWeight: 700, margin: "0 0 6px 0", color: "#171513" }}>
                  Direct Stylist Concierge
                </h3>
                <p style={{ fontSize: "13px", color: "#666", lineHeight: 1.6, margin: 0 }}>
                  Need personalized bridal or groom styling recommendations? Chat directly with our head designer.
                </p>
              </div>
              <a
                href={`https://wa.me/${WHATSAPP_PHONE}?text=Hello%20Alsh%20Designer%2C%20I%20would%20like%20to%20book%20a%20personal%20styling%20session.`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "#25D366",
                  fontWeight: 600,
                  fontSize: "14px",
                  marginTop: "16px",
                  textDecoration: "none",
                }}
              >
                <span>Chat on WhatsApp</span>
                <ArrowRight size={14} />
              </a>
            </div>
          </div>
        )}

        {/* Tab 2: Orders & Inquiries */}
        {activeTab === "orders" && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "36px",
              border: "1px solid rgba(0,0,0,0.06)",
              boxShadow: "0 4px 16px rgba(0,0,0,0.03)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <h2 style={{ fontSize: "20px", fontWeight: 700, margin: "0 0 6px 0", color: "#171513" }}>
                  My Orders &amp; WhatsApp Inquiries
                </h2>
                <p style={{ fontSize: "13px", color: "#666", margin: 0 }}>
                  Track custom wedding ensembles currently in production, measurement confirmation, or dispatched.
                </p>
              </div>
              {orders.length > 0 && (
                <div
                  style={{
                    backgroundColor: "rgba(212, 175, 55, 0.12)",
                    border: "1px solid rgba(212, 175, 55, 0.35)",
                    padding: "6px 14px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#9e731b",
                  }}
                >
                  {orders.length} Registered {orders.length === 1 ? "Creation" : "Creations"}
                </div>
              )}
            </div>

            {loadingOrders ? (
              <div style={{ padding: "60px 20px", textAlign: "center" }}>
                <div
                  style={{
                    display: "inline-block",
                    width: "36px",
                    height: "36px",
                    border: "3px solid rgba(212, 175, 55, 0.2)",
                    borderTopColor: "#d4af37",
                    borderRadius: "50%",
                    animation: "spin 0.8s linear infinite",
                    marginBottom: "12px",
                  }}
                />
                <p style={{ color: "#666", fontSize: "14px", fontWeight: 600 }}>
                  Retrieving your bespoke orders from the atelier registry...
                </p>
              </div>
            ) : orders.length === 0 ? (
              <div
                style={{
                  padding: "44px 24px",
                  borderRadius: "12px",
                  backgroundColor: "#faf8f5",
                  border: "1px dashed rgba(212, 175, 55, 0.4)",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: "40px", marginBottom: "8px" }}>🛍️</div>
                <h4 style={{ fontSize: "17px", fontWeight: 700, margin: "8px 0 6px 0", color: "#171513" }}>
                  No active orders placed yet
                </h4>
                <p style={{ fontSize: "13px", color: "#777", maxWidth: "460px", margin: "0 auto 20px", lineHeight: "1.6" }}>
                  When you proceed to checkout via WhatsApp, your unique royal order code, items, and stitching progress will appear here automatically.
                </p>
                <Link
                  href="/collections/sherwani"
                  className="tf-btn btn-fill radius-3"
                  style={{ backgroundColor: "#171513", borderColor: "#171513", display: "inline-block" }}
                >
                  Explore Royal Collections
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
                {orders.map((order) => {
                  const badgeInfo = (() => {
                    switch (order.status) {
                      case "PENDING_WHATSAPP":
                        return { label: "Inquiry Received", bg: "#fef3c7", color: "#b45309", border: "#fde68a" };
                      case "CONTACTED":
                        return { label: "Stylist In Touch", bg: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" };
                      case "MEASUREMENTS_RECEIVED":
                        return { label: "Measurements Confirmed", bg: "#f3e8ff", color: "#7e22ce", border: "#e9d5ff" };
                      case "IN_STITCHING":
                        return { label: "In Hand-Stitching", bg: "#fef9c3", color: "#854d0e", border: "#fef08a" };
                      case "DISPATCHED":
                        return { label: "Dispatched", bg: "#ccfbf1", color: "#0f766e", border: "#99f6e4" };
                      case "DELIVERED":
                        return { label: "Delivered", bg: "#dcfce7", color: "#15803d", border: "#bbf7d0" };
                      case "CANCELLED":
                        return { label: "Cancelled", bg: "#fee2e2", color: "#b91c1c", border: "#fecaca" };
                      default:
                        return { label: order.status.replace(/_/g, " "), bg: "#f3f4f6", color: "#4b5563", border: "#e5e7eb" };
                    }
                  })();

                  const formattedDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });

                  const reOpenWaUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                    `Hello Alsh Designer! Inquiring regarding my bespoke Order #${order.orderNumber} placed on ${formattedDate}.`
                  )}`;

                  return (
                    <div
                      key={order.id}
                      style={{
                        borderRadius: "14px",
                        border: "1px solid rgba(212, 175, 55, 0.28)",
                        backgroundColor: "#ffffff",
                        boxShadow: "0 4px 18px rgba(0, 0, 0, 0.04)",
                        overflow: "hidden",
                      }}
                    >
                      {/* Order Card Top Bar */}
                      <div
                        style={{
                          backgroundColor: "#faf8f5",
                          padding: "16px 22px",
                          borderBottom: "1px solid rgba(212, 175, 55, 0.2)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "12px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                          <span
                            style={{
                              fontSize: "16px",
                              fontWeight: 800,
                              color: "#111827",
                              fontFamily: "monospace",
                              letterSpacing: "0.5px",
                            }}
                          >
                            #{order.orderNumber}
                          </span>
                          <span style={{ fontSize: "12px", color: "#6b7280" }}>
                            Placed on {formattedDate}
                          </span>
                        </div>

                        {/* Status Badge */}
                        <span
                          style={{
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: 700,
                            backgroundColor: badgeInfo.bg,
                            color: badgeInfo.color,
                            border: `1px solid ${badgeInfo.border}`,
                            letterSpacing: "0.2px",
                          }}
                        >
                          ● {badgeInfo.label}
                        </span>
                      </div>

                      {/* Items List */}
                      <div style={{ padding: "20px 22px" }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                          {order.items.map((item) => (
                            <div
                              key={item.id}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "16px",
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                                {item.image ? (
                                  <Image
                                    src={item.image}
                                    alt={item.title}
                                    width={50}
                                    height={64}
                                    style={{
                                      width: "50px",
                                      height: "64px",
                                      objectFit: "cover",
                                      borderRadius: "6px",
                                      border: "1px solid #f1f5f9",
                                    }}
                                  />
                                ) : (
                                  <div
                                    style={{
                                      width: "50px",
                                      height: "64px",
                                      backgroundColor: "#f3f4f6",
                                      borderRadius: "6px",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      color: "#9ca3af",
                                      fontSize: "11px",
                                    }}
                                  >
                                    Piece
                                  </div>
                                )}
                                <div>
                                  <div style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>
                                    {item.title}
                                  </div>
                                  <div style={{ fontSize: "12px", color: "#6b7280", marginTop: "2px" }}>
                                    Size: <strong>{item.size || "Standard"}</strong> &bull; Qty:{" "}
                                    <strong>{item.quantity}</strong>
                                    {item.color ? ` • ${item.color}` : ""}
                                  </div>
                                </div>
                              </div>
                              <div style={{ fontSize: "14px", fontWeight: 700, color: "#9e731b" }}>
                                {formatINR(item.price * item.quantity)}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Order Footer & Actions */}
                        <div
                          style={{
                            marginTop: "20px",
                            paddingTop: "16px",
                            borderTop: "1px solid #f1f5f9",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            flexWrap: "wrap",
                            gap: "14px",
                          }}
                        >
                          <div>
                            <span style={{ fontSize: "13px", color: "#6b7280" }}>Total Value: </span>
                            <span style={{ fontSize: "18px", fontWeight: 800, color: "#9e731b" }}>
                              {formatINR(order.totalAmount)}
                            </span>
                          </div>

                          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                            <Link
                              href={`/invoice?orderId=${order.id}`}
                              target="_blank"
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                borderRadius: "8px",
                                backgroundColor: "#f8fafc",
                                border: "1px solid #cbd5e1",
                                color: "#334155",
                                fontSize: "13px",
                                fontWeight: 600,
                                textDecoration: "none",
                              }}
                            >
                              <FileText size={14} />
                              <span>View Invoice</span>
                            </Link>

                            <a
                              href={reOpenWaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                borderRadius: "8px",
                                backgroundColor: "#25D366",
                                color: "#ffffff",
                                fontSize: "13px",
                                fontWeight: 700,
                                textDecoration: "none",
                              }}
                            >
                              <MessageCircle size={14} />
                              <span>WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
