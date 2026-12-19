"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { formatINR, WHATSAPP_DISPLAY } from "@/lib/cartStore";

interface OrderDetail {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone: string;
  address?: string | null;
  city?: string | null;
  totalAmount: number;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    title: string;
    size?: string | null;
    price: number;
    quantity: number;
  }>;
}

function InvoiceContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));

  useEffect(() => {
    if (!orderId) return;

    fetch(`/api/orders?id=${encodeURIComponent(orderId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data?.order) {
          setOrder(data.order);
        }
      })
      .catch((err) => console.error("Error loading invoice order:", err))
      .finally(() => setLoading(false));
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="wrapper-invoice" style={{ minHeight: "70vh", display: "flex", alignItems: "center", justifyContent: "center", backgroundColor: "#f8f9fa" }}>
        <p className="text-muted fs-15">Loading bespoke invoice...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="wrapper-invoice" style={{ minHeight: "75vh", backgroundColor: "#f8f9fa", padding: "60px 20px" }}>
        <div
          className="bg-white p-5 text-center"
          style={{ maxWidth: "560px", margin: "0 auto", borderRadius: "12px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}
        >
          <h4 className="mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
            Invoice Not Found
          </h4>
          <p className="text-muted fs-14 mb-4">
            {orderId
              ? "We could not locate an order matching this invoice link. Please verify your Order ID."
              : "Please open your invoice from your Order Confirmation or Track Order page."}
          </p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <Link href="/track-order" className="tf-btn btn-fill radius-3 animate-hover-btn">
              Track My Order
            </Link>
            <Link href="/" className="tf-btn btn-line">
              Back to Boutique
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const invoiceDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="wrapper-invoice" style={{ minHeight: "100vh", backgroundColor: "#f8f9fa", padding: "40px 0" }}>
      <section className="invoice-section">
        <div className="cus-container2" style={{ maxWidth: "800px", margin: "0 auto", padding: "0 20px" }}>
          <div className="top d-flex justify-content-between align-items-center mb-4">
            <Link href="/" className="tf-btn btn-line">
              &larr; Back to Boutique
            </Link>
            <button
              onClick={handlePrint}
              className="tf-btn btn-fill animate-hover-btn"
              style={{ backgroundColor: "#171513", borderColor: "#171513" }}
            >
              Print This Invoice
            </button>
          </div>

          <div
            className="box-invoice bg-white p-5"
            style={{ borderRadius: "12px", boxShadow: "0 10px 30px rgba(0,0,0,0.06)" }}
          >
            <div className="header">
              <div className="wrap-top d-flex justify-content-between align-items-center mb-4 pb-4 border-bottom">
                <div className="box-left">
                  <Link href="/">
                    <Image
                      src="/images/logo.png"
                      alt="Alsh Designer Logo"
                      className="logo"
                      width={140}
                      height={45}
                      style={{ height: "45px", width: "auto", objectFit: "contain" }}
                    />
                  </Link>
                </div>
                <div className="box-right text-end">
                  <div className="title fw-6 fs-14 text-muted">TAX INVOICE</div>
                  <span className="code-num fw-7 fs-18" style={{ color: "#B58428" }}>
                    #{order.orderNumber}
                  </span>
                </div>
              </div>

              <div className="wrap-date row mb-4">
                <div className="col-6">
                  <label className="text-muted fs-13 d-block">Invoice Date:</label>
                  <span className="date fw-6">{invoiceDate}</span>
                </div>
                <div className="col-6 text-end">
                  <label className="text-muted fs-13 d-block">Order Status:</label>
                  <span className="date fw-6" style={{ color: "#16a34a" }}>
                    {order.status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>

              <div className="wrap-info row mb-4 pb-4 border-bottom">
                <div className="col-6">
                  <div className="title fw-6 fs-13 text-muted text-uppercase mb-1">Supplier</div>
                  <div className="sub fw-6 fs-16 mb-1">Alsh Designer Couture</div>
                  <p className="desc text-muted fs-14 mb-0">
                    Bespoke Flagship Studio, MG Road,
                    <br /> Mumbai 400001, Maharashtra, India
                  </p>
                </div>
                <div className="col-6 text-end">
                  <div className="title fw-6 fs-13 text-muted text-uppercase mb-1">Customer / Groom</div>
                  <div className="sub fw-6 fs-16 mb-1">
                    {order.customerName}
                  </div>
                  <p className="desc text-muted fs-14 mb-0">
                    {order.address || "Flagship Atelier Fitting"}, {order.city || "Mumbai"}
                    {order.customerPhone ? (
                      <>
                        <br /> Phone: {order.customerPhone}
                      </>
                    ) : null}
                  </p>
                </div>
              </div>

              <div className="wrap-table-invoice mb-4">
                <table className="invoice-table w-100" style={{ borderCollapse: "collapse" }}>
                  <thead>
                    <tr className="title border-bottom" style={{ textAlign: "left" }}>
                      <th style={{ padding: "12px 0" }}>Description</th>
                      <th style={{ padding: "12px 0" }}>Unit Price</th>
                      <th style={{ padding: "12px 0" }}>Qty</th>
                      <th style={{ padding: "12px 0", textAlign: "right" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((it) => (
                      <tr key={it.id} className="content border-bottom">
                        <td style={{ padding: "14px 0" }}>
                          <div className="fw-6">{it.title}</div>
                          <div className="fs-12 text-muted">
                            Size: {it.size || "Standard"} &bull; Bespoke Atelier Finish
                          </div>
                        </td>
                        <td style={{ padding: "14px 0" }}>{formatINR(it.price)}</td>
                        <td style={{ padding: "14px 0" }}>× {it.quantity}</td>
                        <td style={{ padding: "14px 0", textAlign: "right" }} className="fw-6">
                          {formatINR(it.price * it.quantity)}
                        </td>
                      </tr>
                    ))}
                    <tr className="content">
                      <td colSpan={3} style={{ padding: "18px 0", fontSize: "16px", fontWeight: 700 }}>
                        Total Value of Creation
                      </td>
                      <td
                        style={{
                          padding: "18px 0",
                          textAlign: "right",
                          fontSize: "20px",
                          fontWeight: 700,
                          color: "#B58428",
                        }}
                      >
                        {formatINR(order.totalAmount)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="footer pt-4 border-top">
              <ul className="box-contact d-flex justify-content-between text-muted fs-13 list-unstyled mb-0 flex-wrap gap-2">
                <li>www.alshdesigner.com</li>
                <li>concierge@alshdesigner.com</li>
                <li>{WHATSAPP_DISPLAY}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function InvoicePage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: "50vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ color: "#d4af37", fontWeight: 600 }}>Loading Invoice...</div>
        </div>
      }
    >
      <InvoiceContent />
    </Suspense>
  );
}
