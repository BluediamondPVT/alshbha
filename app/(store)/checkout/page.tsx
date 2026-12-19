"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore, formatINR, WHATSAPP_PHONE } from "@/lib/cartStore";
import { useMounted } from "@/lib/useMounted";

// Modular Section Components
import BillingForm, { CheckoutFormData } from "@/components/checkout/BillingForm";
import OrderSummary from "@/components/checkout/OrderSummary";
import EmptyCartNotice from "@/components/checkout/EmptyCartNotice";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const mounted = useMounted();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState<CheckoutFormData>({
    firstName: "",
    lastName: "",
    country: "India",
    city: "",
    address: "",
    phone: "",
    email: "",
    note: "",
    paymentMethod: "whatsapp",
    agree: true,
  });

  const {
    items,
    getSubtotal,
    clearCart,
    appliedCoupon,
    getDiscountAmount,
    getFinalTotal,
  } = useCartStore();

  useEffect(() => {
    const currentUser = session?.user;
    if (!currentUser) return;
    queueMicrotask(() => {
      const nameParts = (currentUser.name || "").trim().split(" ");
      setFormData((prev) => ({
        ...prev,
        firstName: prev.firstName || nameParts[0] || "",
        lastName: prev.lastName || nameParts.slice(1).join(" ") || "",
        email: prev.email || currentUser.email || "",
      }));
    });
  }, [session]);

  if (!mounted) {
    return (
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">Check Out</div>
        </div>
      </div>
    );
  }

  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const finalTotal = getFinalTotal();

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName.trim() || !formData.phone.trim()) {
      alert("Please enter your First Name and Phone Number.");
      return;
    }

    if (!formData.agree) {
      alert("Please agree to the website terms and conditions.");
      return;
    }

    setErrorMsg("");
    setIsSubmitting(true);

    try {
      const customerFullName = `${formData.firstName} ${formData.lastName}`.trim();
      const combinedNotes = [
        formData.note?.trim(),
        appliedCoupon ? `[Coupon: ${appliedCoupon.code} (-${formatINR(discountAmount)})]` : null,
      ]
        .filter(Boolean)
        .join(" | ");

      // 1. Save order into Neon Database
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerFullName,
          customerEmail: formData.email?.trim() || null,
          customerPhone: formData.phone.trim(),
          address: formData.address?.trim() || null,
          city: formData.city?.trim() || null,
          state: formData.country?.trim() || null,
          postalCode: null,
          notes: combinedNotes || null,
          couponCode: appliedCoupon?.code || null,
          items: items.map((it) => ({
            productId: it.id,
            slug: it.url?.startsWith("/products/")
              ? it.url.replace("/products/", "").split("?")[0]
              : undefined,
            title: it.title,
            size: it.size,
            color: it.color,
            price: it.price,
            quantity: it.qty,
            image: it.image,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not record order. Please try again.");
      }

      const orderNumber = data.orderNumber;
      const orderId = data.orderId;

      // 2. Build verified WhatsApp message with official Order ID
      const lines: string[] = [];
      lines.push("👑 *NEW ROYAL BESPOKE ORDER - ALSH DESIGNER* 👑");
      lines.push("");
      lines.push(`*Order Number:* ${orderNumber}`);
      lines.push(`*Customer:* ${customerFullName}`);
      lines.push(`*Phone:* ${formData.phone}`);
      if (formData.email) lines.push(`*Email:* ${formData.email}`);
      lines.push(`*Delivery Address:* ${formData.address}, ${formData.city}, ${formData.country}`);
      if (formData.note) {
        lines.push(`*Notes/Measurements:* ${formData.note}`);
      }
      lines.push("");
      lines.push("*Ordered Heirloom Pieces:*");
      items.forEach((item, idx) => {
        lines.push(
          `${idx + 1}. *${item.title}* (Size: ${item.size || "Standard"}) × ${item.qty} - ${formatINR(item.price * item.qty)}`
        );
      });
      lines.push("");

      if (appliedCoupon && discountAmount > 0) {
        lines.push(`*Subtotal:* ${formatINR(subtotal)}`);
        lines.push(`*Coupon Applied (${appliedCoupon.code}):* -${formatINR(discountAmount)} (${appliedCoupon.description})`);
        lines.push(`*Final Total Payable:* ${formatINR(finalTotal)}`);
      } else {
        lines.push(`*Total Order Value:* ${formatINR(subtotal)}`);
      }

      lines.push(`*Payment Mode:* ${formData.paymentMethod.toUpperCase()}`);
      lines.push("");
      lines.push(`Please confirm receipt of Order ${orderNumber} and assist with custom fittings.`);

      const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join("\n"))}`;

      // 3. Open WhatsApp in new tab
      window.open(waUrl, "_blank");

      // 4. Clear the shopping cart
      clearCart();

      // 5. Navigate to order success screen
      router.push(`/order-success/${orderId}`);
    } catch (err: unknown) {
      console.error("Order error:", err);
      setErrorMsg(err instanceof Error ? err.message : "Failed to place order. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="alsh-checkout-page">
      {/* 1. Page Title */}
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">Check Out</div>
        </div>
      </div>

      {/* 2. Cart / Checkout Section */}
      <section className="flat-spacing-11">
        <div className="container">
          {errorMsg && (
            <div
              style={{
                backgroundColor: "#fef2f2",
                border: "1px solid #f87171",
                color: "#991b1b",
                padding: "12px 18px",
                borderRadius: "8px",
                marginBottom: "24px",
                fontSize: "14px",
                fontWeight: 600,
              }}
            >
              ⚠️ {errorMsg}
            </div>
          )}

          {items.length === 0 ? (
            <EmptyCartNotice />
          ) : (
            <form onSubmit={handlePlaceOrder}>
              <div className="tf-page-cart-wrap layout-2">
                {/* Left Column: Billing Details */}
                <BillingForm formData={formData} setFormData={setFormData} />

                {/* Right Column: Order Summary & Place Order */}
                <OrderSummary
                  items={items}
                  subtotal={subtotal}
                  formData={formData}
                  setFormData={setFormData}
                  isSubmitting={isSubmitting}
                />
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
