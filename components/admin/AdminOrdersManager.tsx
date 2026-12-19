"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatINR } from "@/lib/cartStore";
import {
  MessageSquare,
  Search,
  Filter,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText,
  ExternalLink,
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  Scissors,
  Truck,
  X,
  Sparkles,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";

export interface OrderItemData {
  id: string;
  title: string;
  size?: string | null;
  color?: string | null;
  price: number;
  quantity: number;
  image?: string | null;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone: string;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  totalAmount: number;
  status: string;
  notes?: string | null;
  createdAt: string | Date;
  items: OrderItemData[];
}

interface AdminOrdersManagerProps {
  initialOrders: AdminOrder[];
}

const STATUS_CONFIG: Record<
  string,
  { label: string; bg: string; color: string; border: string; icon: string }
> = {
  PENDING_WHATSAPP: {
    label: "Inquiry Received",
    bg: "rgba(245, 158, 11, 0.14)",
    color: "#d97706",
    border: "rgba(245, 158, 11, 0.35)",
    icon: "🕒",
  },
  CONTACTED: {
    label: "Stylist In Touch",
    bg: "rgba(59, 130, 246, 0.14)",
    color: "#3b82f6",
    border: "rgba(59, 130, 246, 0.35)",
    icon: "📞",
  },
  MEASUREMENTS_RECEIVED: {
    label: "Measurements Confirmed",
    bg: "rgba(168, 85, 247, 0.14)",
    color: "#a855f7",
    border: "rgba(168, 85, 247, 0.35)",
    icon: "📏",
  },
  IN_STITCHING: {
    label: "In Hand-Stitching",
    bg: "rgba(212, 175, 55, 0.16)",
    color: "var(--neu-gold)",
    border: "rgba(212, 175, 55, 0.4)",
    icon: "🪡",
  },
  DISPATCHED: {
    label: "Dispatched / En Route",
    bg: "rgba(20, 184, 166, 0.14)",
    color: "#14b8a6",
    border: "rgba(20, 184, 166, 0.35)",
    icon: "🚚",
  },
  DELIVERED: {
    label: "Delivered to Patron",
    bg: "rgba(34, 197, 94, 0.14)",
    color: "#22c55e",
    border: "rgba(34, 197, 94, 0.35)",
    icon: "✅",
  },
  CANCELLED: {
    label: "Cancelled",
    bg: "rgba(239, 68, 68, 0.15)",
    color: "#f87171",
    border: "rgba(239, 68, 68, 0.35)",
    icon: "❌",
  },
};

const NEXT_STATUS: Record<string, { next: string; label: string; icon: string }> = {
  PENDING_WHATSAPP: { next: "CONTACTED", label: "Stylist In Touch", icon: "📞" },
  CONTACTED: { next: "MEASUREMENTS_RECEIVED", label: "Confirm Measurements", icon: "📏" },
  MEASUREMENTS_RECEIVED: { next: "IN_STITCHING", label: "Send to Stitching", icon: "🪡" },
  IN_STITCHING: { next: "DISPATCHED", label: "Mark Dispatched", icon: "🚚" },
  DISPATCHED: { next: "DELIVERED", label: "Mark Delivered", icon: "✅" },
};

const MILESTONE_STEPS = [
  { key: "PENDING_WHATSAPP", label: "Inquiry Placed", icon: "🕒", stepNum: "1" },
  { key: "CONTACTED", label: "Stylist In Touch", icon: "📞", stepNum: "2" },
  { key: "MEASUREMENTS_RECEIVED", label: "Fittings Confirmed", icon: "📏", stepNum: "3" },
  { key: "IN_STITCHING", label: "In Stitching", icon: "🪡", stepNum: "4" },
  { key: "DISPATCHED", label: "Dispatched", icon: "🚚", stepNum: "5" },
  { key: "DELIVERED", label: "Delivered", icon: "✅", stepNum: "6" },
];

export default function AdminOrdersManager({ initialOrders }: AdminOrdersManagerProps) {
  const [orders, setOrders] = useState<AdminOrder[]>(initialOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Notes state
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesText, setNotesText] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  // Metrics
  const stats = useMemo(() => {
    const totalCount = orders.length;
    const activeLeads = orders.filter(
      (o) => o.status !== "DELIVERED" && o.status !== "CANCELLED"
    ).length;
    const inStitching = orders.filter((o) => o.status === "IN_STITCHING").length;
    const totalPipelineValue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    return { totalCount, activeLeads, inStitching, totalPipelineValue };
  }, [orders]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Status filter
      if (statusFilter !== "ALL" && order.status !== statusFilter) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = order.customerName.toLowerCase().includes(query);
        const matchesPhone = order.customerPhone.toLowerCase().includes(query);
        const matchesNumber = order.orderNumber.toLowerCase().includes(query);
        const matchesCity = order.city?.toLowerCase().includes(query) || false;
        return matchesName || matchesPhone || matchesNumber || matchesCity;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  // Update status handler
  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingId(orderId);
    // Optimistic update
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
    }

    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status: newStatus }),
      });
      if (!res.ok) {
        throw new Error("Failed to update status");
      }
    } catch (err) {
      console.error("Status update error:", err);
      // Revert if error
      setOrders(initialOrders);
      alert("Could not update order status. Please check your connection.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedOrder) return;
    setSavingNotes(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selectedOrder.id, notes: notesText }),
      });
      if (!res.ok) throw new Error("Failed to save notes");
      setOrders((prev) =>
        prev.map((o) => (o.id === selectedOrder.id ? { ...o, notes: notesText } : o))
      );
      setSelectedOrder((prev) => (prev ? { ...prev, notes: notesText } : null));
      setEditingNotes(false);
    } catch (err) {
      console.error("Notes save error:", err);
      alert("Could not save notes. Please try again.");
    } finally {
      setSavingNotes(false);
    }
  };

  // Delete handler
  const handleDeleteOrder = async (order: AdminOrder) => {
    if (!confirm(`Are you sure you want to delete order #${order.orderNumber} for ${order.customerName}?`)) {
      return;
    }

    setOrders((prev) => prev.filter((o) => o.id !== order.id));
    if (selectedOrder?.id === order.id) {
      setSelectedOrder(null);
    }

    try {
      const res = await fetch(`/api/admin/orders?id=${order.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Failed to delete order");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete order.");
      setOrders(initialOrders);
    }
  };

  const getCleanPhone = (phone: string) => {
    return phone.replace(/[^0-9]/g, "");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      {/* 1. Neumorphic Stat Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "18px",
        }}
      >
        {/* Total Inquiries */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Total Inquiries &amp; Orders
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "var(--neu-gold)",
              }}
            >
              <MessageSquare size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "var(--neu-text-primary)", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.totalCount}
          </div>
        </div>

        {/* Active Inquiries */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(245, 158, 11, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Active Leads / In-Progress
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "#d97706",
              }}
            >
              <Clock size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "#d97706", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.activeLeads}
          </div>
        </div>

        {/* Hand-Stitching */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(212, 175, 55, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Atelier Hand-Stitching
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "var(--neu-gold)",
              }}
            >
              <Scissors size={18} />
            </div>
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800, color: "var(--neu-gold)", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {stats.inStitching}
          </div>
        </div>

        {/* Pipeline Value */}
        <div
          className="neu-card"
          style={{
            padding: "22px 24px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "20%",
              right: "20%",
              height: "2px",
              background: "radial-gradient(ellipse at center, rgba(34, 197, 94, 0.5), transparent)",
            }}
          />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
              Pipeline Valuation
            </span>
            <div
              className="neu-icon-well"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                color: "#22c55e",
              }}
            >
              <TrendingUp size={18} />
            </div>
          </div>
          <div style={{ fontSize: "28px", fontWeight: 800, color: "#22c55e", marginTop: "10px", letterSpacing: "-0.5px" }}>
            {formatINR(stats.totalPipelineValue)}
          </div>
        </div>
      </div>

      {/* 2. Neumorphic Search & Status Filter Bar */}
      <div
        className="neu-card"
        style={{
          padding: "20px 22px",
          display: "flex",
          flexDirection: "column",
          gap: "18px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap" }}>
          {/* Search Box */}
          <div
            className="neu-inset"
            style={{
              position: "relative",
              flex: "1 1 300px",
              maxWidth: "480px",
              display: "flex",
              alignItems: "center",
              padding: "0 14px",
              borderRadius: "12px",
            }}
          >
            <Search
              size={17}
              style={{
                color: "var(--neu-text-secondary)",
                flexShrink: 0,
              }}
            />
            <input
              type="text"
              placeholder="Search by customer name, phone, city, or order #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 10px",
                backgroundColor: "transparent",
                border: "none",
                outline: "none",
                color: "var(--neu-text-primary)",
                fontSize: "13px",
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--neu-text-secondary)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div style={{ fontSize: "13px", color: "var(--neu-text-secondary)" }}>
            Showing <strong>{filteredOrders.length}</strong> of {orders.length} orders
          </div>
        </div>

        {/* Status Filter Buttons (Tactile Pills) */}
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
          {[
            { key: "ALL", label: "All Orders" },
            { key: "PENDING_WHATSAPP", label: "Inquiry Received" },
            { key: "CONTACTED", label: "Stylist In Touch" },
            { key: "MEASUREMENTS_RECEIVED", label: "Measurements Confirmed" },
            { key: "IN_STITCHING", label: "In Stitching" },
            { key: "DISPATCHED", label: "Dispatched" },
            { key: "DELIVERED", label: "Delivered" },
          ].map((tab) => {
            const isSelected = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={isSelected ? "neu-btn-gold" : "neu-btn"}
                style={{
                  padding: "7px 15px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: isSelected ? 700 : 600,
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Orders Table (Neumorphic Card) */}
      {filteredOrders.length === 0 ? (
        <div
          className="neu-card"
          style={{
            padding: "60px 24px",
            textAlign: "center",
          }}
        >
          <div
            className="neu-icon-well"
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              margin: "0 auto 16px",
              color: "var(--neu-text-secondary)",
            }}
          >
            <ShoppingBag size={26} />
          </div>
          <h3 style={{ fontSize: "18px", color: "var(--neu-text-primary)", margin: "0 0 6px", fontWeight: 700 }}>
            No orders found
          </h3>
          <p style={{ color: "var(--neu-text-secondary)", fontSize: "13px", margin: 0, maxWidth: "400px", marginInline: "auto" }}>
            {searchQuery
              ? `No matching inquiries found for "${searchQuery}".`
              : "When customers place orders via WhatsApp on the website, they will appear here in real-time."}
          </p>
        </div>
      ) : (
        <div
          className="neu-card"
          style={{
            borderRadius: "16px",
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
              <thead>
                <tr
                  style={{
                    background: "var(--neu-table-head)",
                    borderBottom: "1px solid var(--neu-border)",
                    color: "var(--neu-text-secondary)",
                    fontSize: "11px",
                    textTransform: "uppercase",
                    letterSpacing: "0.8px",
                  }}
                >
                  <th style={{ padding: "16px 20px" }}>Order #</th>
                  <th style={{ padding: "16px 20px" }}>Customer / Contact</th>
                  <th style={{ padding: "16px 20px" }}>Pieces</th>
                  <th style={{ padding: "16px 20px" }}>Total Value</th>
                  <th style={{ padding: "16px 20px" }}>Status</th>
                  <th style={{ padding: "16px 20px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const cfg = STATUS_CONFIG[order.status] || {
                    label: order.status,
                    bg: "var(--neu-inset-bg)",
                    color: "var(--neu-text-primary)",
                    border: "var(--neu-border)",
                    icon: "•",
                  };
                  const dateStr = new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  const cleanPhone = getCleanPhone(order.customerPhone);
                  const waChatUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hello ${order.customerName}! This is Alsh Designer Couture. We received your bespoke inquiry for Order #${order.orderNumber}. How may we assist with your tailoring and fittings?`
                  )}`;

                  return (
                    <tr
                      key={order.id}
                      style={{
                        borderBottom: "1px solid var(--neu-border)",
                        transition: "background-color 0.2s ease",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--neu-table-row-hover)")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                    >
                      {/* Order Number */}
                      <td style={{ padding: "16px 20px" }}>
                        <div
                          onClick={() => {
                            setSelectedOrder(order);
                            setNotesText(order.notes || "");
                            setEditingNotes(false);
                          }}
                          title="Click to view order dossier & status pipeline"
                          style={{
                            fontWeight: 800,
                            color: "var(--neu-gold)",
                            fontFamily: "monospace",
                            fontSize: "15px",
                            letterSpacing: "0.5px",
                            cursor: "pointer",
                          }}
                        >
                          #{order.orderNumber}
                        </div>
                        <div style={{ color: "var(--neu-text-secondary)", fontSize: "11px", marginTop: "4px" }}>
                          {dateStr}
                        </div>
                      </td>

                      {/* Customer Info */}
                      <td style={{ padding: "16px 20px" }}>
                        <div style={{ fontWeight: 700, color: "var(--neu-text-primary)", fontSize: "14px" }}>{order.customerName}</div>
                        <div style={{ color: "var(--neu-text-secondary)", fontSize: "12px", marginTop: "3px" }}>
                          {order.customerPhone}
                        </div>
                        {order.city && (
                          <div style={{ color: "var(--neu-text-muted)", fontSize: "11px", marginTop: "2px" }}>
                            📍 {order.city}
                          </div>
                        )}
                      </td>

                      {/* Ordered Items Summary */}
                      <td style={{ padding: "16px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          {order.items.slice(0, 2).map((item) => (
                            item.image ? (
                              <Image
                                key={item.id}
                                src={item.image}
                                alt={item.title}
                                width={38}
                                height={50}
                                style={{
                                  width: "38px",
                                  height: "50px",
                                  borderRadius: "6px",
                                  objectFit: "cover",
                                  border: "1px solid var(--neu-border)",
                                }}
                              />
                            ) : null
                          ))}
                          <div>
                            <div style={{ color: "var(--neu-text-primary)", fontWeight: 600 }}>
                              {order.items.length} {order.items.length === 1 ? "Piece" : "Pieces"}
                            </div>
                            <div style={{ color: "var(--neu-text-secondary)", fontSize: "11px", maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {order.items.map((i) => i.title).join(", ")}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Total Amount */}
                      <td style={{ padding: "16px 20px" }}>
                        <span style={{ fontWeight: 800, color: "var(--neu-gold)", fontSize: "15px" }}>
                          {formatINR(order.totalAmount)}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td style={{ padding: "16px 20px" }}>
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="neu-inset"
                          style={{
                            padding: "8px 12px",
                            borderRadius: "10px",
                            color: cfg.color,
                            fontSize: "12px",
                            fontWeight: 700,
                            cursor: "pointer",
                            outline: "none",
                          }}
                        >
                          <option value="PENDING_WHATSAPP">
                            🕒 Inquiry Received
                          </option>
                          <option value="CONTACTED">
                            📞 Stylist In Touch
                          </option>
                          <option value="MEASUREMENTS_RECEIVED">
                            📏 Measurements Confirmed
                          </option>
                          <option value="IN_STITCHING">
                            🪡 In Hand-Stitching
                          </option>
                          <option value="DISPATCHED">
                            🚚 Dispatched
                          </option>
                          <option value="DELIVERED">
                            ✅ Delivered
                          </option>
                          <option value="CANCELLED">
                            ❌ Cancelled
                          </option>
                        </select>

                        {NEXT_STATUS[order.status] && (
                          <div>
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => handleStatusChange(order.id, NEXT_STATUS[order.status].next)}
                              style={{
                                marginTop: "6px",
                                padding: "4px 10px",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: 700,
                                backgroundColor: "rgba(212, 175, 55, 0.14)",
                                border: "1px solid rgba(212, 175, 55, 0.45)",
                                color: "var(--neu-gold)",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "5px",
                                transition: "all 0.15s ease",
                              }}
                              title={`Advance to ${NEXT_STATUS[order.status].label}`}
                            >
                              <span>{NEXT_STATUS[order.status].icon}</span>
                              <span>Advance &rarr;</span>
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "16px 20px", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "8px", alignItems: "center" }}>
                          {/* 1-Click WhatsApp */}
                          <a
                            href={waChatUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Chat with Customer on WhatsApp"
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              backgroundColor: "#16a34a",
                              color: "#ffffff",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              textDecoration: "none",
                              transition: "transform 0.15s ease",
                            }}
                          >
                            <MessageSquare size={15} />
                          </a>

                          {/* View Details Modal */}
                          <button
                            type="button"
                            title="View Full Order Details"
                            onClick={() => {
                              setSelectedOrder(order);
                              setNotesText(order.notes || "");
                              setEditingNotes(false);
                            }}
                            className="neu-btn"
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              color: "var(--neu-text-primary)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            <Eye size={15} />
                          </button>

                          {/* Print Invoice */}
                          <Link
                            href={`/invoice?orderId=${order.id}`}
                            target="_blank"
                            title="View / Print Tax Invoice"
                            className="neu-btn"
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              color: "var(--neu-gold)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              textDecoration: "none",
                            }}
                          >
                            <FileText size={15} />
                          </Link>

                          {/* Delete */}
                          <button
                            type="button"
                            title="Delete Order"
                            onClick={() => handleDeleteOrder(order)}
                            className="neu-btn"
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              color: "var(--neu-text-secondary)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--neu-text-secondary)")}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Full Order Details Modal */}
      {selectedOrder && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 9999,
          }}
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="neu-card"
            style={{
              padding: "28px",
              maxWidth: "680px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              backgroundColor: "var(--neu-modal-bg)",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.16)",
              border: "1px solid var(--neu-border)",
              color: "var(--neu-text-primary)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                paddingBottom: "18px",
                borderBottom: "1px solid var(--neu-border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <span style={{ fontSize: "11px", color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 700 }}>
                  Bespoke Order Dossier
                </span>
                <h3 style={{ fontSize: "22px", fontWeight: 800, margin: "4px 0 0", color: "var(--neu-gold)", fontFamily: "monospace" }}>
                  #{selectedOrder.orderNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="neu-btn"
                style={{
                  width: "36px",
                  height: "36px",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--neu-text-secondary)",
                  cursor: "pointer",
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div style={{ padding: "20px 0", display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Customer Information */}
              <div
                className="neu-inset"
                style={{
                  padding: "18px 20px",
                  borderRadius: "14px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--neu-gold)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "8px" }}>
                      Customer Details
                    </div>
                    <div style={{ fontSize: "17px", fontWeight: 800, color: "var(--neu-text-primary)" }}>
                      {selectedOrder.customerName}
                    </div>
                    <div style={{ fontSize: "13px", color: "var(--neu-text-secondary)", marginTop: "4px" }}>
                      📞 {selectedOrder.customerPhone} {selectedOrder.customerEmail ? `• ✉️ ${selectedOrder.customerEmail}` : ""}
                    </div>
                    <div style={{ fontSize: "13px", color: "var(--neu-text-secondary)", marginTop: "4px" }}>
                      📍 {selectedOrder.address ? `${selectedOrder.address}, ${selectedOrder.city || ""}` : "Fitting at Flagship Showroom"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Atelier Milestone Pipeline Controller */}
              <div
                className="neu-card"
                style={{
                  padding: "18px 20px",
                  borderRadius: "14px",
                  border: "1px solid var(--neu-border)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "8px" }}>
                  <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
                    Live Atelier Milestone Pipeline
                  </div>
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: "20px",
                      fontSize: "11px",
                      fontWeight: 700,
                      backgroundColor: STATUS_CONFIG[selectedOrder.status]?.bg || "var(--neu-inset-bg)",
                      color: STATUS_CONFIG[selectedOrder.status]?.color || "var(--neu-text-primary)",
                      border: `1px solid ${STATUS_CONFIG[selectedOrder.status]?.border || "var(--neu-border)"}`,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <span>{STATUS_CONFIG[selectedOrder.status]?.icon}</span>
                    <span>{STATUS_CONFIG[selectedOrder.status]?.label || selectedOrder.status}</span>
                  </span>
                </div>

                {/* 6 Interactive Milestone Chips */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                    gap: "8px",
                  }}
                >
                  {MILESTONE_STEPS.map((step, idx) => {
                    const isActive = selectedOrder.status === step.key;
                    const currentIndex = MILESTONE_STEPS.findIndex((s) => s.key === selectedOrder.status);
                    const isPast = currentIndex !== -1 && idx < currentIndex;

                    return (
                      <button
                        key={step.key}
                        type="button"
                        disabled={updatingId === selectedOrder.id}
                        onClick={() => handleStatusChange(selectedOrder.id, step.key)}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-start",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          cursor: "pointer",
                          textAlign: "left",
                          transition: "all 0.15s ease",
                          background: isActive
                            ? "rgba(212, 175, 55, 0.14)"
                            : isPast
                            ? "rgba(34, 197, 94, 0.08)"
                            : "var(--neu-inset-bg)",
                          border: isActive
                            ? "1px solid var(--neu-gold)"
                            : isPast
                            ? "1px solid rgba(34, 197, 94, 0.3)"
                            : "1px solid var(--neu-border)",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", marginBottom: "4px" }}>
                          <span style={{ fontSize: "14px" }}>{step.icon}</span>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 800,
                              color: isActive ? "var(--neu-gold)" : isPast ? "#22c55e" : "var(--neu-text-muted)",
                            }}
                          >
                            {isActive ? "ACTIVE" : isPast ? "DONE ✓" : `STEP ${step.stepNum}`}
                          </span>
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            fontWeight: isActive ? 800 : 600,
                            color: isActive ? "var(--neu-gold)" : isPast ? "#22c55e" : "var(--neu-text-secondary)",
                            lineHeight: "1.3",
                          }}
                        >
                          {step.label}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Advance Quick Action Bar */}
                <div
                  style={{
                    marginTop: "14px",
                    paddingTop: "12px",
                    borderTop: "1px solid var(--neu-border)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  {NEXT_STATUS[selectedOrder.status] ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span style={{ fontSize: "12px", color: "var(--neu-text-secondary)" }}>Next Stage:</span>
                      <button
                        type="button"
                        disabled={updatingId === selectedOrder.id}
                        onClick={() => handleStatusChange(selectedOrder.id, NEXT_STATUS[selectedOrder.status].next)}
                        className="neu-btn-gold"
                        style={{
                          padding: "6px 14px",
                          borderRadius: "8px",
                          fontSize: "12px",
                          fontWeight: 700,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <span>{NEXT_STATUS[selectedOrder.status].icon}</span>
                        <span>Advance to {NEXT_STATUS[selectedOrder.status].label} &rarr;</span>
                      </button>
                    </div>
                  ) : selectedOrder.status === "DELIVERED" ? (
                    <span style={{ fontSize: "12px", color: "#22c55e", fontWeight: 700 }}>
                      🎉 Bespoke Ensemble Successfully Delivered to Patron
                    </span>
                  ) : (
                    <span style={{ fontSize: "12px", color: "#ef4444" }}>
                      Order is currently cancelled.
                    </span>
                  )}

                  {selectedOrder.status !== "CANCELLED" ? (
                    <button
                      type="button"
                      disabled={updatingId === selectedOrder.id}
                      onClick={() => handleStatusChange(selectedOrder.id, "CANCELLED")}
                      style={{
                        padding: "4px 10px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        color: "#ef4444",
                        background: "rgba(239, 68, 68, 0.1)",
                        border: "1px solid rgba(239, 68, 68, 0.25)",
                        cursor: "pointer",
                      }}
                    >
                      Mark as Cancelled
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={updatingId === selectedOrder.id}
                      onClick={() => handleStatusChange(selectedOrder.id, "PENDING_WHATSAPP")}
                      style={{
                        padding: "4px 10px",
                        borderRadius: "6px",
                        fontSize: "11px",
                        color: "var(--neu-gold)",
                        background: "rgba(212, 175, 55, 0.14)",
                        border: "1px solid rgba(212, 175, 55, 0.3)",
                        cursor: "pointer",
                      }}
                    >
                      Reactivate to Inquiry
                    </button>
                  )}
                </div>
              </div>

              {/* Bespoke Tailoring & Measurements Notes (Interactive) */}
              <div
                className="neu-inset"
                style={{
                  padding: "16px 20px",
                  borderRadius: "14px",
                  border: "1px solid rgba(212, 175, 55, 0.25)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "10px",
                  }}
                >
                  <div style={{ fontSize: "11px", fontWeight: 800, color: "var(--neu-gold)", textTransform: "uppercase", letterSpacing: "0.8px" }}>
                    ✂️ Bespoke Tailoring &amp; Fit Notes
                  </div>
                  {!editingNotes && (
                    <button
                      type="button"
                      onClick={() => {
                        setNotesText(selectedOrder.notes || "");
                        setEditingNotes(true);
                      }}
                      className="neu-btn"
                      style={{
                        padding: "4px 10px",
                        fontSize: "11px",
                        fontWeight: 700,
                        color: "var(--neu-gold)",
                        borderRadius: "8px",
                        cursor: "pointer",
                      }}
                    >
                      {selectedOrder.notes ? "Edit Notes" : "+ Add Fit Notes"}
                    </button>
                  )}
                </div>

                {editingNotes ? (
                  <div>
                    <textarea
                      value={notesText}
                      onChange={(e) => setNotesText(e.target.value)}
                      placeholder="Enter custom measurements, special collar/cuff preferences, requested delivery dates, or fitting notes..."
                      rows={3}
                      className="neu-inset"
                      style={{
                        width: "100%",
                        padding: "12px",
                        borderRadius: "10px",
                        color: "var(--neu-text-primary)",
                        fontSize: "13px",
                        resize: "vertical",
                        fontFamily: "inherit",
                        border: "1px solid rgba(212, 175, 55, 0.35)",
                        outline: "none",
                        backgroundColor: "var(--neu-surface)",
                      }}
                    />
                    <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setNotesText(selectedOrder.notes || "");
                          setEditingNotes(false);
                        }}
                        className="neu-btn"
                        style={{
                          padding: "6px 14px",
                          fontSize: "12px",
                          color: "var(--neu-text-secondary)",
                          borderRadius: "8px",
                          cursor: "pointer",
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={savingNotes}
                        onClick={handleSaveNotes}
                        className="neu-btn-gold"
                        style={{
                          padding: "6px 16px",
                          fontSize: "12px",
                          fontWeight: 700,
                          borderRadius: "8px",
                          cursor: savingNotes ? "not-allowed" : "pointer",
                        }}
                      >
                        {savingNotes ? "Saving..." : "Save Notes"}
                      </button>
                    </div>
                  </div>
                ) : selectedOrder.notes ? (
                  <div style={{ fontSize: "14px", color: "var(--neu-text-primary)", fontStyle: "italic", lineHeight: "1.6" }}>
                    &ldquo;{selectedOrder.notes}&rdquo;
                  </div>
                ) : (
                  <div style={{ fontSize: "12px", color: "var(--neu-text-muted)", fontStyle: "italic" }}>
                    No tailoring notes entered yet. Click &ldquo;+ Add Fit Notes&rdquo; to record measurements or custom alterations.
                  </div>
                )}
              </div>

              {/* Ordered Items List */}
              <div>
                <div style={{ fontSize: "12px", fontWeight: 800, color: "var(--neu-text-secondary)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "12px" }}>
                  Ensemble Pieces ({selectedOrder.items.length})
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {selectedOrder.items.map((it) => (
                    <div
                      key={it.id}
                      className="neu-inset"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "14px 18px",
                        borderRadius: "12px",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                        {it.image && (
                          <Image
                            src={it.image}
                            alt={it.title}
                            width={44}
                            height={56}
                            style={{
                              width: "44px",
                              height: "56px",
                              objectFit: "cover",
                              borderRadius: "6px",
                              border: "1px solid var(--neu-border)",
                            }}
                          />
                        )}
                        <div>
                          <div style={{ fontWeight: 700, color: "var(--neu-text-primary)", fontSize: "14px" }}>
                            {it.title}
                          </div>
                          <div style={{ fontSize: "12px", color: "var(--neu-text-secondary)", marginTop: "2px" }}>
                            Size: <strong>{it.size || "Standard"}</strong> &bull; Qty:{" "}
                            <strong>{it.quantity}</strong>
                            {it.color ? ` • ${it.color}` : ""}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, color: "var(--neu-gold)", fontSize: "15px" }}>
                        {formatINR(it.price * it.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Summary */}
              <div
                className="neu-card"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "18px 22px",
                  borderRadius: "12px",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                }}
              >
                <span style={{ fontSize: "14px", fontWeight: 700, color: "var(--neu-text-secondary)" }}>Total Valuation:</span>
                <span style={{ fontSize: "22px", fontWeight: 800, color: "var(--neu-gold)" }}>
                  {formatINR(selectedOrder.totalAmount)}
                </span>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div
              style={{
                paddingTop: "18px",
                borderTop: "1px solid var(--neu-border)",
                display: "flex",
                justifyContent: "flex-end",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <Link
                href={`/invoice?orderId=${selectedOrder.id}`}
                target="_blank"
                className="neu-btn"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  padding: "10px 18px",
                  fontSize: "13px",
                  fontWeight: 600,
                  textDecoration: "none",
                }}
              >
                <FileText size={15} />
                <span>Open Tax Invoice</span>
              </Link>

              <a
                href={`https://wa.me/${getCleanPhone(selectedOrder.customerPhone)}?text=${encodeURIComponent(
                  `Hello ${selectedOrder.customerName}! This is Alsh Designer Couture regarding your bespoke Order #${selectedOrder.orderNumber}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  padding: "10px 20px",
                  borderRadius: "10px",
                  backgroundColor: "#16a34a",
                  color: "#ffffff",
                  fontSize: "13px",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
              >
                <MessageSquare size={15} />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
