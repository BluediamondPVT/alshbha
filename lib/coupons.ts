export interface Coupon {
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderValue?: number;
}

export const ATELIER_COUPONS: Coupon[] = [
  {
    code: "ROYAL10",
    description: "10% Royal Welcome Privileges",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 10000,
  },
  {
    code: "WEDDING5000",
    description: "Flat ₹5,000 Off Wedding & Bridal Ensembles",
    discountType: "fixed",
    discountValue: 5000,
    minOrderValue: 40000,
  },
  {
    code: "ATELIER15",
    description: "15% Exclusive Runway Heritage Discount",
    discountType: "percentage",
    discountValue: 15,
    minOrderValue: 60000,
  },
];

export function calculateCouponDiscount(coupon: Coupon, subtotal: number): number {
  if (subtotal <= 0) return 0;
  if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
    return 0;
  }
  if (coupon.discountType === "percentage") {
    return Math.min(Math.round((subtotal * coupon.discountValue) / 100), subtotal);
  }
  return Math.min(coupon.discountValue, subtotal);
}

export function validateCouponCode(
  rawCode: string | null | undefined,
  subtotal: number
): { valid: boolean; coupon: Coupon | null; discount: number; message?: string } {
  if (!rawCode || typeof rawCode !== "string" || !rawCode.trim()) {
    return { valid: false, coupon: null, discount: 0 };
  }

  const code = rawCode.trim().toUpperCase();
  const coupon = ATELIER_COUPONS.find((c) => c.code === code);
  if (!coupon) {
    return {
      valid: false,
      coupon: null,
      discount: 0,
      message: "Invalid promo code. Please check and try again.",
    };
  }

  if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      coupon: null,
      discount: 0,
      message: `This coupon requires a minimum cart value of ₹${coupon.minOrderValue.toLocaleString("en-IN")}.`,
    };
  }

  return {
    valid: true,
    coupon,
    discount: calculateCouponDiscount(coupon, subtotal),
  };
}
