import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ATELIER_COUPONS,
  Coupon,
  calculateCouponDiscount,
} from "@/lib/coupons";

export { ATELIER_COUPONS };
export type { Coupon };

export interface CartItem {
  id: string;
  title: string;
  price: number;
  color?: string;
  size: string;
  qty: number;
  image: string;
  url: string;
}

interface CartStore {
  items: CartItem[];
  isOpen: boolean;
  appliedCoupon: Coupon | null;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotalCount: () => number;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  getDiscountAmount: () => number;
  getFinalTotal: () => number;
}

export const WHATSAPP_PHONE =
  (process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "919876543210").replace(/\D/g, "");

export const WHATSAPP_DISPLAY =
  WHATSAPP_PHONE.length === 12 && WHATSAPP_PHONE.startsWith("91")
    ? `+91 ${WHATSAPP_PHONE.slice(2, 7)} ${WHATSAPP_PHONE.slice(7)}`
    : `+${WHATSAPP_PHONE}`;

export function formatINR(val: number): string {
  return "₹" + Number(val).toLocaleString("en-IN");
}

export function buildWhatsAppCartCheckoutUrl(
  items: CartItem[],
  appliedCoupon?: Coupon | null
): string {
  if (items.length === 0) {
    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
      "Hello Alsh Designer! I am interested in exploring your royal luxury menswear."
    )}`;
  }

  let text = "Hello Alsh Designer! I would like to place an order for the following items:\n\n";

  let subtotal = 0;
  items.forEach((item, index) => {
    const itemTotal = item.price * item.qty;
    subtotal += itemTotal;
    text += `${index + 1}. *${item.title}*\n`;
    text += `   - Size: ${item.size || "Standard"}\n`;
    if (item.color) {
      text += `   - Style/Color: ${item.color}\n`;
    }
    text += `   - Qty: ${item.qty} × ${formatINR(item.price)} = ${formatINR(itemTotal)}\n\n`;
  });

  text += `------------------------------------\n`;
  text += `*Subtotal:* ${formatINR(subtotal)}\n`;

  let finalTotal = subtotal;
  if (appliedCoupon) {
    let discount = 0;
    if (appliedCoupon.discountType === "percentage") {
      discount = Math.round((subtotal * appliedCoupon.discountValue) / 100);
    } else {
      discount = appliedCoupon.discountValue;
    }
    discount = Math.min(discount, subtotal);
    finalTotal = Math.max(0, subtotal - discount);

    text += `*Coupon Applied (${appliedCoupon.code}):* -${formatINR(discount)} (${appliedCoupon.description})\n`;
    text += `*Final Order Value:* ${formatINR(finalTotal)}\n`;
  }

  text += `*Estimated Delivery:* 7-10 Days (Handcrafted & Tailored)\n\n`;
  text += `Please confirm availability and share payment/measurement details.`;

  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppSingleItemUrl(
  title: string,
  price: number | string,
  size: string = "S",
  qty: number = 1
): string {
  const cleanPriceStr = typeof price === "number" ? formatINR(price) : price;
  const text =
    `Hello Alsh Designer! I would like to order the following piece:\n\n` +
    `- *Item:* ${title}\n` +
    `- *Price:* ${cleanPriceStr}\n` +
    `- *Size:* ${size}\n` +
    `- *Quantity:* ${qty}\n\n` +
    `Please let me know about bespoke sizing, availability, and payment steps.`;

  return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      appliedCoupon: null,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      addItem: (itemData) => {
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) => i.title === itemData.title && i.size === itemData.size
          );

          if (existingIndex > -1) {
            const updatedItems = [...state.items];
            updatedItems[existingIndex].qty += itemData.qty;
            return { items: updatedItems, isOpen: true };
          } else {
            const newItem: CartItem = {
              ...itemData,
              id: `${itemData.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${itemData.size.toLowerCase()}-${Date.now()}`,
            };
            return { items: [...state.items, newItem], isOpen: true };
          }
        });
      },
      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
      updateQty: (id, qty) => {
        if (qty <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, qty } : item
          ),
        }));
      },
      clearCart: () => set({ items: [], appliedCoupon: null }),
      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.price * (item.qty || 1),
          0
        );
      },
      getTotalCount: () => {
        return get().items.reduce((sum, item) => sum + (item.qty || 1), 0);
      },
      applyCoupon: (rawCode: string) => {
        const code = rawCode.trim().toUpperCase();
        const coupon = ATELIER_COUPONS.find((c) => c.code === code);
        if (!coupon) {
          return { success: false, message: "Invalid promo code. Please check and try again." };
        }
        const subtotal = get().getSubtotal();
        if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
          return {
            success: false,
            message: `This coupon requires a minimum cart value of ${formatINR(coupon.minOrderValue)}.`,
          };
        }
        set({ appliedCoupon: coupon });
        return { success: true, message: `🎉 ${coupon.code} applied! ${coupon.description}` };
      },
      removeCoupon: () => set({ appliedCoupon: null }),
      getDiscountAmount: () => {
        const { appliedCoupon } = get();
        if (!appliedCoupon) return 0;
        const subtotal = get().getSubtotal();
        return calculateCouponDiscount(appliedCoupon, subtotal);
      },
      getFinalTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = get().getDiscountAmount();
        return Math.max(0, subtotal - discount);
      },
    }),
    {
      name: "ecomus_cart",
    }
  )
);
