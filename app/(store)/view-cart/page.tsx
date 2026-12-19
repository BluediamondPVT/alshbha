"use client";

import React, { useState } from "react";
import { useCartStore } from "@/lib/cartStore";
import { useMounted } from "@/lib/useMounted";

// Modular Section Components
import CartCountdownNotice from "@/components/cart/CartCountdownNotice";
import CartTable from "@/components/cart/CartTable";
import CartSummary from "@/components/cart/CartSummary";
import EmptyCartState from "@/components/cart/EmptyCartState";

export default function ViewCartPage() {
  const mounted = useMounted();
  const [orderNote, setOrderNote] = useState("");

  const { items, removeItem, updateQty, getSubtotal } = useCartStore();

  if (!mounted) {
    return (
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">Shopping Cart</div>
        </div>
      </div>
    );
  }

  const subtotal = getSubtotal();

  return (
    <div className="alsh-view-cart-page">
      {/* 1. Page Title */}
      <div className="tf-page-title">
        <div className="container-full">
          <div className="heading text-center">Shopping Cart</div>
        </div>
      </div>

      {/* 2. Cart Section */}
      <section className="flat-spacing-11">
        <div className="container">
          {items.length === 0 ? (
            <EmptyCartState />
          ) : (
            <>
              {/* Limited Fabric Allocation Alert */}
              <CartCountdownNotice />

              <div className="tf-page-cart-wrap">
                {/* Left Column: Cart Items Table & Notes */}
                <CartTable
                  items={items}
                  onRemove={removeItem}
                  onUpdateQty={updateQty}
                  orderNote={orderNote}
                  setOrderNote={setOrderNote}
                />

                {/* Right Column: Free Shipping Bar & Checkout Buttons */}
                <CartSummary subtotal={subtotal} items={items} />
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
