import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAllProducts, getProductsByCategory, mapPrismaProduct } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim();
    const limitParam = Number(searchParams.get("limit"));
    const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 100) : undefined;

    let products;
    if (search) {
      const rows = await prisma.product.findMany({
        where: {
          inStock: true,
          ...(category && category !== "mens-wear" ? { categorySlug: category } : {}),
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { categoryName: { contains: search, mode: "insensitive" } },
            { shortDesc: { contains: search, mode: "insensitive" } },
          ],
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        take: limit ?? 20,
        include: {
          category: { select: { name: true, slug: true } },
        },
      });
      products = rows.map(mapPrismaProduct);
    } else {
      products = category
        ? await getProductsByCategory(category, limit ? { take: limit } : undefined)
        : await getAllProducts(limit ? { take: limit } : undefined);
    }

    return NextResponse.json(
      { success: true, products },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.error("Public products API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
