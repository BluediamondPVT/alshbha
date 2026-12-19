import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { validateCouponCode } from "@/lib/coupons";
import type { Prisma } from "@prisma/client";
import type { Session } from "next-auth";

interface IncomingOrderItem {
  productId?: unknown;
  slug?: unknown;
  title?: unknown;
  size?: unknown;
  color?: unknown;
  price?: unknown;
  quantity?: unknown;
  image?: unknown;
}

type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;

export const dynamic = "force-dynamic";

// Helper to generate unique order number: ALSH-2026-XXXX
async function generateOrderNumber(): Promise<string> {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 5; attempt++) {
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    const candidate = `ALSH-${year}-${randomPart}`;
    const existing = await prisma.order.findUnique({
      where: { orderNumber: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
  }
  // Fallback with timestamp
  return `ALSH-${year}-${Date.now().toString().slice(-4)}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      address,
      city,
      state,
      postalCode,
      notes,
      couponCode,
      items,
    } = body;

    // Validation
    if (!customerName || typeof customerName !== "string" || !customerName.trim()) {
      return NextResponse.json(
        { success: false, error: "Customer name is required" },
        { status: 400 }
      );
    }

    if (!customerPhone || typeof customerPhone !== "string" || !customerPhone.trim()) {
      return NextResponse.json(
        { success: false, error: "Phone number is required for WhatsApp confirmation" },
        { status: 400 }
      );
    }

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cart cannot be empty" },
        { status: 400 }
      );
    }

    // Check optional session for logged-in user
    let userId: string | null = null;
    try {
      const session = await auth();
      if (session?.user?.id) {
        userId = session.user.id;
      }
    } catch {
      // Guest user, userId remains null
    }

    const orderNumber = await generateOrderNumber();

    // Look up authoritative product prices from Neon DB (match by id, slug, or title)
    const typedItems = items as IncomingOrderItem[];
    const rawProductIds = typedItems
      .map((it) => it.productId)
      .filter((id): id is string => typeof id === "string" && Boolean(id.trim()));
    const rawSlugs = typedItems
      .map((it) => it.slug)
      .filter((slug): slug is string => typeof slug === "string" && Boolean(slug.trim()));
    const rawTitles = typedItems
      .map((it) => it.title)
      .filter((title): title is string => typeof title === "string" && Boolean(title.trim()));

    const lookupConditions: Prisma.ProductWhereInput[] = [];
    if (rawProductIds.length > 0) lookupConditions.push({ id: { in: rawProductIds } });
    if (rawSlugs.length > 0) lookupConditions.push({ slug: { in: rawSlugs } });
    if (rawTitles.length > 0) lookupConditions.push({ title: { in: rawTitles } });

    const existingProducts =
      lookupConditions.length > 0
        ? await prisma.product.findMany({
            where: { OR: lookupConditions },
            select: { id: true, slug: true, title: true, price: true },
          })
        : [];

    const byId = new Map(existingProducts.map((p) => [p.id, p]));
    const bySlug = new Map(existingProducts.map((p) => [p.slug, p]));
    const byTitle = new Map(existingProducts.map((p) => [p.title, p]));

    const normalizedItems = typedItems.map((item) => {
      const dbProduct =
        (typeof item.productId === "string" && byId.get(item.productId)) ||
        (typeof item.slug === "string" && bySlug.get(item.slug)) ||
        (typeof item.title === "string" && byTitle.get(item.title)) ||
        null;

      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const unitPrice = dbProduct
        ? Number(dbProduct.price)
        : Math.max(0, Number(item.price) || 0);

      return {
        productId: dbProduct ? dbProduct.id : null,
        title: dbProduct ? dbProduct.title : String(item.title || "Bespoke Garment").trim(),
        size: item.size ? String(item.size).trim() : null,
        color: item.color ? String(item.color).trim() : null,
        price: unitPrice,
        quantity,
        image: item.image ? String(item.image).trim() : null,
      };
    });

    const serverSubtotal = normalizedItems.reduce(
      (sum, it) => sum + it.price * it.quantity,
      0
    );

    const couponResult = validateCouponCode(couponCode, serverSubtotal);
    const computedTotal = Math.max(0, serverSubtotal - couponResult.discount);

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId,
        customerName: customerName.trim(),
        customerEmail: customerEmail?.trim() || null,
        customerPhone: customerPhone.trim(),
        address: address?.trim() || null,
        city: city?.trim() || null,
        state: state?.trim() || null,
        postalCode: postalCode?.trim() || null,
        notes: notes?.trim() || null,
        totalAmount: computedTotal,
        status: "PENDING_WHATSAPP",
        items: {
          create: normalizedItems,
        },
      },
      include: {
        items: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        orderNumber: order.orderNumber,
        orderId: order.id,
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to record order",
      },
      { status: 500 }
    );
  }
}

function sanitizeOrderForCaller(order: OrderWithItems, session: Session | null) {
  const role = (session?.user as { role?: string } | undefined)?.role;
  const userId = session?.user?.id;
  const isOwnerOrAdmin =
    role === "ADMIN" || (Boolean(userId) && order.userId === userId);

  if (isOwnerOrAdmin) {
    return order;
  }

  return {
    ...order,
    customerEmail: null,
    customerPhone: order.customerPhone
      ? `••••••${String(order.customerPhone).slice(-4)}`
      : "",
    address: null,
    notes: null,
  };
}

// GET: fetch logged-in user's orders or specific order by orderNumber/id
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("id");
    const orderNumber = searchParams.get("orderNumber");
    const phone = searchParams.get("phone");

    let session: Session | null = null;
    try {
      session = await auth();
    } catch {
      session = null;
    }

    // Phone query (for customer order tracking)
    if (phone) {
      const cleanPhone = phone.trim().replace(/\D/g, "");
      if (cleanPhone.length < 10) {
        return NextResponse.json(
          { success: false, error: "Please enter a valid 10-digit mobile number" },
          { status: 400 }
        );
      }
      const searchSuffix = cleanPhone.slice(-10);

      const orders = await prisma.order.findMany({
        where: {
          customerPhone: {
            contains: searchSuffix,
          },
        },
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      });

      return NextResponse.json({
        success: true,
        orders: orders.map((o) => sanitizeOrderForCaller(o, session)),
      });
    }

    // Single order query (for confirmation page / invoice / track order)
    if (orderId || orderNumber) {
      const cleanOrderNumber = orderNumber?.trim();
      const order = await prisma.order.findFirst({
        where: {
          OR: [
            ...(orderId ? [{ id: orderId }] : []),
            ...(cleanOrderNumber
              ? [
                  { orderNumber: cleanOrderNumber },
                  { orderNumber: { equals: cleanOrderNumber, mode: "insensitive" as const } },
                ]
              : []),
          ],
        },
        include: {
          items: true,
        },
      });

      if (!order) {
        return NextResponse.json(
          { success: false, error: "Order not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        order: sanitizeOrderForCaller(order, session),
      });
    }

    // Otherwise fetch list for authenticated user
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required to view order history" },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Error retrieving orders:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to retrieve orders",
      },
      { status: 500 }
    );
  }
}
