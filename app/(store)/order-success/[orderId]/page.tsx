import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { formatINR, WHATSAPP_PHONE } from "@/lib/cartStore";
import { CheckCircle2, MessageCircle, FileText, ArrowRight, MapPin, Sparkles, Phone, Mail } from "lucide-react";

interface OrderSuccessPageProps {
  params: Promise<{ orderId: string }>;
}

interface OrderItemRecord {
  id: string;
  title: string;
  price: number;
  quantity: number;
  size?: string | null;
  color?: string | null;
  image?: string | null;
}

export default async function OrderSuccessPage({ params }: OrderSuccessPageProps) {
  const { orderId } = await params;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  // Build the WhatsApp re-open link
  const lines: string[] = [];
  lines.push("👑 *ROYAL BESPOKE ORDER - ALSH DESIGNER* 👑");
  lines.push("");
  lines.push(`*Order Number:* ${order.orderNumber}`);
  lines.push(`*Customer:* ${order.customerName}`);
  lines.push(`*Phone:* ${order.customerPhone}`);
  if (order.customerEmail) lines.push(`*Email:* ${order.customerEmail}`);
  if (order.address) {
    lines.push(`*Delivery Address:* ${order.address}, ${order.city || ""}`);
  }
  if (order.notes) {
    lines.push(`*Notes/Measurements:* ${order.notes}`);
  }
  lines.push("");
  lines.push("*Ordered Heirloom Pieces:*");
  order.items.forEach((item: OrderItemRecord, idx: number) => {
    lines.push(
      `${idx + 1}. *${item.title}* (Size: ${item.size || "Standard"}) × ${item.quantity} - ${formatINR(
        item.price * item.quantity
      )}`
    );
  });
  lines.push("");
  lines.push(`*Total Order Value:* ${formatINR(order.totalAmount)}`);
  lines.push("");
  lines.push(`Please confirm receipt of Order ${order.orderNumber} and assist with custom fittings.`);

  const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;

  return (
    <div style={{ backgroundColor: "#faf8f5", minHeight: "85vh", padding: "60px 16px" }}>
      <div style={{ maxWidth: "860px", margin: "0 auto" }}>
        {/* Success Header Card */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "18px",
            border: "1px solid rgba(212, 175, 55, 0.25)",
            padding: "44px 32px",
            textAlign: "center",
            boxShadow: "0 12px 35px rgba(0, 0, 0, 0.05)",
            marginBottom: "28px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Top Gold Accent Bar */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "4px",
              background: "linear-gradient(90deg, #d4af37, #f6e082, #d4af37)",
            }}
          />

          {/* Success Icon */}
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              backgroundColor: "#f0fdf4",
              border: "2px solid #86efac",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              color: "#16a34a",
              boxShadow: "0 6px 18px rgba(22, 163, 74, 0.15)",
            }}
          >
            <CheckCircle2 size={42} />
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "4px 14px",
              borderRadius: "20px",
              backgroundColor: "rgba(212, 175, 55, 0.12)",
              color: "#9e731b",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "0.8px",
              textTransform: "uppercase",
              marginBottom: "12px",
            }}
          >
            <Sparkles size={13} color="#9e731b" />
            <span>Order Recorded In Atelier</span>
          </div>

          <h1
            style={{
              fontSize: "32px",
              fontWeight: 800,
              color: "#111827",
              margin: "0 0 10px",
              fontFamily: '"Plus Jakarta Sans", serif',
            }}
          >
            Thank You, {order.customerName.split(" ")[0]}!
          </h1>
          <p
            style={{
              color: "#6b7280",
              fontSize: "15px",
              maxWidth: "540px",
              margin: "0 auto 20px",
              lineHeight: "1.6",
            }}
          >
            Your royal bespoke order has been secured in the Alsh Designer atelier database.
            Our master tailor and concierge will review your selections.
          </p>

          {/* Order ID Pill */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "#f8fafc",
              border: "1px dashed rgba(212, 175, 55, 0.4)",
              borderRadius: "12px",
              padding: "10px 24px",
              margin: "0 auto",
            }}
          >
            <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 500 }}>
              Official Order Reference:
            </span>
            <span
              style={{
                fontSize: "17px",
                fontWeight: 800,
                color: "#d4af37",
                letterSpacing: "0.5px",
                fontFamily: "monospace",
              }}
            >
              #{order.orderNumber}
            </span>
          </div>
        </div>

        {/* Action Buttons (WhatsApp + Invoice) */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "16px",
            marginBottom: "28px",
          }}
        >
          {/* WhatsApp Direct Connect */}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              backgroundColor: "#25D366",
              color: "#ffffff",
              padding: "16px 24px",
              borderRadius: "12px",
              fontWeight: 700,
              fontSize: "15px",
              textDecoration: "none",
              boxShadow: "0 6px 20px rgba(37, 211, 102, 0.3)",
              transition: "transform 0.2s ease",
            }}
          >
            <MessageCircle size={20} />
            <span>Chat on WhatsApp Concierge</span>
          </a>

          {/* View / Print Tax Invoice */}
          <Link
            href={`/invoice?orderId=${order.id}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              backgroundColor: "#111827",
              color: "#ffffff",
              padding: "16px 24px",
              borderRadius: "12px",
              fontWeight: 600,
              fontSize: "15px",
              textDecoration: "none",
              boxShadow: "0 6px 20px rgba(0, 0, 0, 0.15)",
            }}
          >
            <FileText size={20} color="#d4af37" />
            <span>View &amp; Print Tax Invoice</span>
          </Link>
        </div>

        {/* Order Details & Summary Card */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "18px",
            border: "1px solid rgba(0, 0, 0, 0.08)",
            padding: "32px",
            boxShadow: "0 6px 24px rgba(0, 0, 0, 0.04)",
          }}
        >
          <h3
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#111827",
              margin: "0 0 20px",
              borderBottom: "1px solid #f1f5f9",
              paddingBottom: "12px",
            }}
          >
            Order Details &amp; Selected Pieces
          </h3>

          {/* Items List */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "24px" }}>
            {order.items.map((item: OrderItemRecord) => (
              <div
                key={item.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px",
                  borderRadius: "10px",
                  backgroundColor: "#fafaf9",
                  border: "1px solid #f3f4f6",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.title}
                      width={60}
                      height={75}
                      style={{
                        width: "60px",
                        height: "75px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "60px",
                        height: "75px",
                        backgroundColor: "#e5e7eb",
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#9ca3af",
                        fontSize: "12px",
                      }}
                    >
                      Piece
                    </div>
                  )}
                  <div>
                    <h4 style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: 700, color: "#111827" }}>
                      {item.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}>
                      Size: <strong>{item.size || "Standard"}</strong> &bull; Qty:{" "}
                      <strong>{item.quantity}</strong>
                    </p>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "16px", fontWeight: 700, color: "#9e731b" }}>
                    {formatINR(item.price * item.quantity)}
                  </div>
                  <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                    ({formatINR(item.price)} each)
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Financials */}
          <div
            style={{
              padding: "16px 20px",
              borderRadius: "12px",
              backgroundColor: "#faf8f5",
              border: "1px solid rgba(212, 175, 55, 0.25)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "28px",
            }}
          >
            <span style={{ fontSize: "16px", fontWeight: 600, color: "#111827" }}>Total Amount:</span>
            <span style={{ fontSize: "22px", fontWeight: 800, color: "#9e731b" }}>
              {formatINR(order.totalAmount)}
            </span>
          </div>

          {/* Customer & Delivery Summary Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "20px",
              borderTop: "1px solid #f1f5f9",
              paddingTop: "24px",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#6b7280", fontSize: "13px", marginBottom: "6px" }}>
                <Phone size={14} />
                <span>Contact Details</span>
              </div>
              <div style={{ fontWeight: 700, color: "#111827", fontSize: "14px" }}>
                {order.customerName}
              </div>
              <div style={{ color: "#374151", fontSize: "13px" }}>{order.customerPhone}</div>
              {order.customerEmail && (
                <div style={{ color: "#6b7280", fontSize: "13px" }}>{order.customerEmail}</div>
              )}
            </div>

            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#6b7280", fontSize: "13px", marginBottom: "6px" }}>
                <MapPin size={14} />
                <span>Delivery Address</span>
              </div>
              <div style={{ color: "#374151", fontSize: "14px", lineHeight: "1.5" }}>
                {order.address ? (
                  <>
                    {order.address}, {order.city || ""}
                  </>
                ) : (
                  <span style={{ color: "#9ca3af" }}>Fitting at Showroom</span>
                )}
              </div>
            </div>

            {order.notes && (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px", color: "#6b7280", fontSize: "13px", marginBottom: "6px" }}>
                  <Sparkles size={14} />
                  <span>Bespoke Notes</span>
                </div>
                <div style={{ color: "#374151", fontSize: "13px", fontStyle: "italic", lineHeight: "1.5" }}>
                  &ldquo;{order.notes}&rdquo;
                </div>
              </div>
            )}
          </div>

          {/* Return to Shopping */}
          <div style={{ marginTop: "32px", textAlign: "center" }}>
            <Link
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                color: "#111827",
                fontWeight: 600,
                fontSize: "14px",
                textDecoration: "none",
              }}
            >
              <span>Return to Collections &amp; Runway</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
