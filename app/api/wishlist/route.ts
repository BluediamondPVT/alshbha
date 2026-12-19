import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

type ProductRow = Prisma.ProductGetPayload<Record<string, never>>;

function mapProductToWishlistItem(p: ProductRow) {
  const images = Array.isArray(p.images) && p.images.length > 0 ? p.images : ["/images/logo.png"];
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
    image: images[0],
    images,
    sizes: Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : ["38", "40", "42", "44"],
    colors: Array.isArray(p.colors) ? p.colors : [],
    badge: p.badge || undefined,
    shortDesc: p.shortDesc || "",
    description: p.description || "",
    categorySlug: p.categorySlug,
    categoryName: p.categoryName,
  };
}

async function fetchUserWishlist(userId: string) {
  const rows = await prisma.wishlist.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { product: true },
  });
  return rows.filter((r) => r.product).map((r) => mapProductToWishlistItem(r.product));
}

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const items = await fetchUserWishlist(session.user.id);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("Wishlist GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to load wishlist" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await req.json();
    const { action = "add", productId, productIds } = body;

    // Merge guest localStorage items into DB on login
    if (action === "sync") {
      if (Array.isArray(productIds) && productIds.length > 0) {
        const cleanIds = productIds.filter((id): id is string => typeof id === "string" && Boolean(id.trim()));
        if (cleanIds.length > 0) {
          const validProducts = await prisma.product.findMany({
            where: { id: { in: cleanIds } },
            select: { id: true },
          });
          if (validProducts.length > 0) {
            await prisma.wishlist.createMany({
              data: validProducts.map((p) => ({ userId, productId: p.id })),
              skipDuplicates: true,
            });
          }
        }
      }
      const items = await fetchUserWishlist(userId);
      return NextResponse.json({ success: true, items });
    }

    if (!productId || typeof productId !== "string") {
      return NextResponse.json({ success: false, error: "productId is required" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    if (action === "toggle") {
      const existing = await prisma.wishlist.findUnique({
        where: { userId_productId: { userId, productId } },
      });
      if (existing) {
        await prisma.wishlist.delete({ where: { id: existing.id } });
      } else {
        await prisma.wishlist.create({ data: { userId, productId } });
      }
    } else if (action === "remove") {
      await prisma.wishlist.deleteMany({ where: { userId, productId } });
    } else {
      await prisma.wishlist.upsert({
        where: { userId_productId: { userId, productId } },
        update: {},
        create: { userId, productId },
      });
    }

    const items = await fetchUserWishlist(userId);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("Wishlist POST error:", error);
    return NextResponse.json({ success: false, error: "Failed to update wishlist" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const clear = searchParams.get("clear") === "true";
    const productId = searchParams.get("productId");

    if (clear) {
      await prisma.wishlist.deleteMany({ where: { userId: session.user.id } });
    } else if (productId) {
      await prisma.wishlist.deleteMany({
        where: { userId: session.user.id, productId },
      });
    } else {
      return NextResponse.json({ success: false, error: "Missing productId or clear=true" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Wishlist DELETE error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete wishlist item" }, { status: 500 });
  }
}
