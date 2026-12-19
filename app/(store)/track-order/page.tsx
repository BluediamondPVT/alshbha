"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { formatINR, WHATSAPP_PHONE } from "@/lib/cartStore";
import {
  Search,
  Package,
  Clock,
  Scissors,
  CheckCircle2,
  Truck,
  MessageCircle,
  FileText,
  AlertCircle,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Phone,
} from "lucide-react";

interface OrderItem {
  id: string;
  title: string;
  size?: string | null;
  color?: string | null;
  price: number;
  quantity: number;
  image?: string | null;
}

interface OrderData {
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
  items: OrderItem[];
}

const MILESTONES = [
  {
    key: "PENDING_WHATSAPP",
    title: "Order Placed",
    desc: "Order recorded in atelier registry",
    icon: Clock,
  },
  {
    key: "CONTACTED",
    title: "Stylist Assigned",
    desc: "Personal stylist connected via WhatsApp",
    icon: MessageCircle,
  },
  {
    key: "MEASUREMENTS_RECEIVED",
    title: "Fittings Confirmed",
    desc: "Measurements verified by masterji",
    icon: Scissors,
  },
  {
    key: "IN_STITCHING",
    title: "In Hand-Stitching",
    desc: "Hand zardozi embroidery & tailoring in progress",
    icon: Sparkles,
  },
  {
    key: "DISPATCHED",
    title: "Dispatched",
    desc: "Handcrafted parcel on the way",
    icon: Truck,
  },
  {
    key: "DELIVERED",
    title: "Delivered",
    desc: "Received with royal satisfaction",
    icon: CheckCircle2,
  },
];

function getMilestoneIndex(status: string): number {
  switch (status) {
    case "PENDING_WHATSAPP":
      return 0;
    case "CONTACTED":
      return 1;
    case "MEASUREMENTS_RECEIVED":
      return 2;
    case "IN_STITCHING":
      return 3;
    case "DISPATCHED":
      return 4;
    case "DELIVERED":
      return 5;
    case "CANCELLED":
      return -1;
    default:
      return 0;
  }
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("query") || searchParams.get("orderNumber") || "";

  const [query, setQuery] = useState(initialQuery);
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSearch = async (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setErrorMsg("Please enter an Order Number or Mobile Number");
      return;
    }

    setErrorMsg("");
    setLoading(true);
    setHasSearched(true);
    setOrders([]);

    try {
      const isPhoneOnly = /^\+?[0-9\s-]{7,15}$/.test(trimmed);
      let url = "";

      if (isPhoneOnly) {
        url = `/api/orders?phone=${encodeURIComponent(trimmed)}`;
      } else {
        url = `/api/orders?orderNumber=${encodeURIComponent(trimmed)}`;
      }

      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "No matching order found. Please verify your details.");
        return;
      }

      if (data.order) {
        setOrders([data.order]);
      } else if (Array.isArray(data.orders)) {
        if (data.orders.length === 0) {
          setErrorMsg("No orders found for this phone number.");
        } else {
          setOrders(data.orders);
        }
      }
    } catch (err: unknown) {
      console.error("Tracking lookup error:", err);
      setErrorMsg("Failed to connect to atelier registry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!initialQuery) return;
    let active = true;
    (async () => {
      const trimmed = initialQuery.trim();
      if (!trimmed) return;
      await Promise.resolve();
      if (!active) return;
      setErrorMsg("");
      setLoading(true);
      setHasSearched(true);
      setOrders([]);
      try {
        const isPhoneOnly = /^\+?[0-9\s-]{7,15}$/.test(trimmed);
        const url = isPhoneOnly
          ? `/api/orders?phone=${encodeURIComponent(trimmed)}`
          : `/api/orders?orderNumber=${encodeURIComponent(trimmed)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!active) return;
        if (!res.ok || !data.success) {
          setErrorMsg(data.error || "No matching order found. Please verify your details.");
          return;
        }
        if (data.order) {
          setOrders([data.order]);
        } else if (Array.isArray(data.orders)) {
          if (data.orders.length === 0) {
            setErrorMsg("No orders found for this phone number.");
          } else {
            setOrders(data.orders);
          }
        }
      } catch (err: unknown) {
        console.error("Tracking lookup error:", err);
        if (active) setErrorMsg("Failed to connect to atelier registry. Please try again.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [initialQuery]);

  const onSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  return (
    <div style={{ backgroundColor: "#faf8f5", minHeight: "85vh", padding: "40px 16px 80px" }}>
      <div style={{ maxWidth: "880px", margin: "0 auto" }}>
        {/* Header Title */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              backgroundColor: "rgba(212, 175, 55, 0.12)",
              color: "#b58428",
              padding: "6px 16px",
              borderRadius: "30px",
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "1px",
              textTransform: "uppercase",
              marginBottom: "12px",
            }}
          >
            <ShieldCheck size={14} />
            <span>Atelier Live Order Tracker</span>
          </div>
          <h1
            style={{
              fontSize: "32px",
              fontWeight: 700,
              color: "#171513",
              fontFamily: "'Playfair Display', serif",
              marginBottom: "10px",
            }}
          >
            Track Your Bespoke Order
          </h1>
          <p style={{ color: "#666", fontSize: "14px", maxWidth: "540px", margin: "0 auto" }}>
            Monitor the handcrafting journey of your bridal, sherwani, or bespoke formalwear from
            fabric allocation to doorstep delivery.
          </p>
        </div>

        {/* Search Input Box */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "24px",
            boxShadow: "0 8px 30px rgba(0, 0, 0, 0.05)",
            border: "1px solid rgba(212, 175, 55, 0.25)",
            marginBottom: "36px",
          }}
        >
          <form onSubmit={onSubmitForm}>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 300px", position: "relative" }}>
                <Search
                  size={18}
                  style={{
                    position: "absolute",
                    left: "16px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#999",
                  }}
                />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter Order # (e.g. ALSH-2026-1234) or 10-digit Phone..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{
                    height: "50px",
                    paddingLeft: "46px",
                    fontSize: "14px",
                    borderRadius: "8px",
                    borderColor: "#e0d9cf",
                  }}
                />
              </div>
              <button
                type="submit"
                className="tf-btn btn-fill"
                disabled={loading}
                style={{
                  backgroundColor: "#171513",
                  borderColor: "#171513",
                  height: "50px",
                  padding: "0 28px",
                  borderRadius: "8px",
                  fontSize: "14px",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                {loading ? "Checking Registry..." : "Track Ensemble"}
                {!loading && <ArrowRight size={15} />}
              </button>
            </div>
          </form>

          <div
            style={{
              marginTop: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: "8px",
              fontSize: "12px",
              color: "#777",
            }}
          >
            <span>Tip: You can use the Order # from your WhatsApp receipt or your phone number.</span>
            <a
              href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                "Hello Alsh Designer! Can you help me find my order tracking details?"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#b58428", textDecoration: "none", fontWeight: 600 }}
            >
              Need help? Chat with Concierge &rarr;
            </a>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <div
              style={{
                display: "inline-block",
                width: "42px",
                height: "42px",
                border: "3px solid rgba(212, 175, 55, 0.2)",
                borderTopColor: "#d4af37",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
                marginBottom: "14px",
              }}
            />
            <p style={{ color: "#555", fontSize: "14px", fontWeight: 600 }}>
              Retrieving live tailoring milestone records from Neon registry...
            </p>
          </div>
        )}

        {/* Error / Not Found Message */}
        {!loading && hasSearched && errorMsg && (
          <div
            style={{
              backgroundColor: "#fff",
              borderRadius: "14px",
              border: "1px solid #fed7aa",
              padding: "32px 24px",
              textAlign: "center",
              boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
            }}
          >
            <AlertCircle size={38} color="#ea580c" style={{ margin: "0 auto 12px" }} />
            <h4 style={{ fontSize: "18px", fontWeight: 700, color: "#171513", marginBottom: "8px" }}>
              Order Not Found
            </h4>
            <p style={{ color: "#666", fontSize: "14px", maxWidth: "480px", margin: "0 auto 20px" }}>
              {errorMsg}
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setErrorMsg("");
                  setHasSearched(false);
                }}
                className="btn btn-outline-dark"
                style={{ borderRadius: "6px", fontSize: "13px", padding: "10px 22px" }}
              >
                Clear Search
              </button>
              <a
                href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                  `Hello Alsh Designer! I'm trying to track my order with query "${query}". Could you check it for me?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-success"
                style={{
                  borderRadius: "6px",
                  fontSize: "13px",
                  padding: "10px 22px",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <MessageCircle size={15} />
                Ask Master Tailor on WhatsApp
              </a>
            </div>
          </div>
        )}

        {/* Results: Order Cards */}
        {!loading && orders.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
            {orders.map((order) => {
              const currentStep = getMilestoneIndex(order.status);
              const formattedDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              });

              const waChatUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                `Hello Alsh Designer! Inquiring regarding my bespoke Order #${order.orderNumber} placed by ${order.customerName}.`
              )}`;

              return (
                <div
                  key={order.id}
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: "18px",
                    border: "1px solid rgba(212, 175, 55, 0.3)",
                    boxShadow: "0 10px 35px rgba(0, 0, 0, 0.05)",
                    overflow: "hidden",
                  }}
                >
                  {/* Card Header */}
                  <div
                    style={{
                      background: "linear-gradient(135deg, #171513 0%, #2a241e 100%)",
                      color: "#ffffff",
                      padding: "24px 28px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "16px",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: "12px", color: "#d4af37", fontWeight: 700, letterSpacing: "1px" }}>
                        OFFICIAL ATELIER ORDER
                      </div>
                      <h3
                        style={{
                          fontSize: "22px",
                          fontWeight: 800,
                          margin: "4px 0",
                          fontFamily: "monospace",
                          color: "#ffffff",
                        }}
                      >
                        #{order.orderNumber}
                      </h3>
                      <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)" }}>
                        Placed on {formattedDate} &bull; Customer:{" "}
                        <strong style={{ color: "#fff" }}>{order.customerName}</strong>
                      </div>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: "12px", color: "rgba(255,255,255,0.7)" }}>Total Value</div>
                      <div style={{ fontSize: "20px", fontWeight: 700, color: "#d4af37" }}>
                        {formatINR(order.totalAmount)}
                      </div>
                    </div>
                  </div>

                  {/* 5-Step Crafting Journey */}
                  <div style={{ padding: "32px 28px", borderBottom: "1px solid #f0eae1" }}>
                    <h5
                      style={{
                        fontSize: "15px",
                        fontWeight: 700,
                        color: "#171513",
                        marginBottom: "24px",
                        letterSpacing: "0.5px",
                        textTransform: "uppercase",
                      }}
                    >
                      Bespoke Tailoring Timeline
                    </h5>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                        gap: "16px",
                        position: "relative",
                      }}
                    >
                      {MILESTONES.map((step, idx) => {
                        const isDone = currentStep >= idx && currentStep !== -1;
                        const isCurrent = currentStep === idx;
                        const Icon = step.icon;

                        return (
                          <div
                            key={step.key}
                            style={{
                              textAlign: "center",
                              position: "relative",
                              opacity: isDone ? 1 : 0.45,
                            }}
                          >
                            <div
                              style={{
                                width: "48px",
                                height: "48px",
                                borderRadius: "50%",
                                backgroundColor: isCurrent
                                  ? "#171513"
                                  : isDone
                                  ? "#d4af37"
                                  : "#f3f4f6",
                                color: isCurrent || isDone ? "#ffffff" : "#9ca3af",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                margin: "0 auto 10px",
                                border: isCurrent ? "3px solid #d4af37" : "none",
                                boxShadow: isCurrent
                                  ? "0 0 12px rgba(212, 175, 55, 0.5)"
                                  : "none",
                                transition: "all 0.3s ease",
                              }}
                            >
                              <Icon size={20} />
                            </div>
                            <div
                              style={{
                                fontSize: "13px",
                                fontWeight: isCurrent ? 700 : 600,
                                color: isCurrent ? "#171513" : isDone ? "#333" : "#888",
                                marginBottom: "4px",
                              }}
                            >
                              {step.title}
                            </div>
                            <div style={{ fontSize: "11px", color: "#888", lineHeight: "1.4" }}>
                              {step.desc}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Ordered Pieces */}
                  <div style={{ padding: "28px" }}>
                    <h5
                      style={{
                        fontSize: "15px",
                        fontWeight: 700,
                        color: "#171513",
                        marginBottom: "16px",
                        textTransform: "uppercase",
                      }}
                    >
                      Ensemble Items ({order.items.length})
                    </h5>

                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "16px",
                            padding: "12px",
                            backgroundColor: "#faf8f5",
                            borderRadius: "10px",
                            border: "1px solid #f0e6d6",
                          }}
                        >
                          <Image
                            src={item.image || "/images/shop/products/sherwani-royal.jpg"}
                            alt={item.title}
                            width={56}
                            height={70}
                            style={{
                              width: "56px",
                              height: "70px",
                              objectFit: "cover",
                              borderRadius: "6px",
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: "14px", color: "#171513" }}>
                              {item.title}
                            </div>
                            <div style={{ fontSize: "12px", color: "#666", marginTop: "2px" }}>
                              Size: <strong>{item.size || "Standard"}</strong> &bull; Qty:{" "}
                              <strong>{item.quantity}</strong>
                              {item.color && (
                                <>
                                  {" "}
                                  &bull; Color: <strong>{item.color}</strong>
                                </>
                              )}
                            </div>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: "14px", color: "#b58428" }}>
                            {formatINR(item.price * item.quantity)}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Bottom Actions */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginTop: "24px",
                        paddingTop: "20px",
                        borderTop: "1px solid #f0eae1",
                        flexWrap: "wrap",
                        gap: "12px",
                      }}
                    >
                      <Link
                        href={`/invoice?orderId=${order.id}`}
                        className="btn btn-outline-dark"
                        style={{
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: 600,
                          padding: "10px 18px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <FileText size={15} />
                        View &amp; Print Invoice
                      </Link>

                      <a
                        href={waChatUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-success"
                        style={{
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: 600,
                          padding: "10px 22px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          backgroundColor: "#25D366",
                          borderColor: "#25D366",
                        }}
                      >
                        <MessageCircle size={16} />
                        Connect with Stylist on WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ color: "#d4af37", fontSize: "16px", fontWeight: 600 }}>Loading Order Tracker...</div>
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
