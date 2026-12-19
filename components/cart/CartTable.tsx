"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { CartItem, formatINR } from "@/lib/cartStore";

interface CartTableProps {
  items: CartItem[];
  onRemove: (id: string) => void;
  onUpdateQty: (id: string, qty: number) => void;
  orderNote: string;
  setOrderNote: (note: string) => void;
}

export default function CartTable({
  items,
  onRemove,
  onUpdateQty,
  orderNote,
  setOrderNote,
}: CartTableProps) {
  return (
    <div className="tf-page-cart-item">
      <div className="table-responsive">
        <table className="tf-table-page-cart">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Quantity</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={`${item.id}-${item.size}`} className="tf-cart-item">
                <td className="tf-cart-item_product">
                  <Link href={item.url || "/collections/sherwani"} className="img-box">
                    <Image
                      src={item.image || "/images/logo.png"}
                      alt={item.title}
                      width={80}
                      height={100}
                      style={{ width: "100%", height: "auto", objectFit: "cover" }}
                    />
                  </Link>
                  <div className="cart-info">
                    <Link href={item.url || "/collections/sherwani"} className="cart-title link">
                      {item.title}
                    </Link>
                    <div className="cart-meta-variant">Size: {item.size}</div>
                    <span
                      className="remove-cart link remove"
                      onClick={() => onRemove(item.id)}
                      style={{ cursor: "pointer", color: "#888", fontSize: "12px" }}
                    >
                      Remove
                    </span>
                  </div>
                </td>
                <td className="tf-cart-item_price tf-variant-item-price" data-title="Price">
                  <div className="cart-price price">{formatINR(item.price)}</div>
                </td>
                <td className="tf-cart-item_quantity" data-title="Quantity">
                  <div className="cart-quantity">
                    <div className="wg-quantity">
                      <span
                        className="btn-quantity btndecrease"
                        onClick={() => onUpdateQty(item.id, item.qty - 1)}
                        style={{ cursor: "pointer" }}
                      >
                        -
                      </span>
                      <input type="text" name="number" value={item.qty} readOnly />
                      <span
                        className="btn-quantity btnincrease"
                        onClick={() => onUpdateQty(item.id, item.qty + 1)}
                        style={{ cursor: "pointer" }}
                      >
                        +
                      </span>
                    </div>
                  </div>
                </td>
                <td className="tf-cart-item_total tf-variant-item-total" data-title="Total">
                  <div className="cart-total price fw-6">{formatINR(item.price * item.qty)}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tf-page-cart-note mt-4">
        <label htmlFor="cart-note">Add Bespoke Measurement &amp; Order Notes</label>
        <textarea
          name="note"
          id="cart-note"
          placeholder="Special styling notes, wedding dates, customized sleeve length, or requested color trims..."
          value={orderNote}
          onChange={(e) => setOrderNote(e.target.value)}
        />
      </div>
    </div>
  );
}
