import prisma from "@/lib/prisma";

export async function getDbCategories() {
  try {
    return await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  } catch (error) {
    console.error("Error fetching categories from DB:", error);
    return [];
  }
}

export async function getDbProducts(options?: {
  categorySlug?: string;
  isFeatured?: boolean;
  limit?: number;
  skip?: number;
  orderBy?: "price_asc" | "price_desc" | "newest";
}) {
  try {
    const where: Record<string, unknown> = { inStock: true };

    if (options?.categorySlug && options.categorySlug !== "mens-wear") {
      where.categorySlug = options.categorySlug;
    }

    if (options?.isFeatured !== undefined) {
      where.isFeatured = options.isFeatured;
    }

    let orderBy: Record<string, "asc" | "desc"> = { createdAt: "desc" };
    if (options?.orderBy === "price_asc") {
      orderBy = { price: "asc" };
    } else if (options?.orderBy === "price_desc") {
      orderBy = { price: "desc" };
    }

    return await prisma.product.findMany({
      where,
      orderBy,
      take: options?.limit,
      skip: options?.skip,
    });
  } catch (error) {
    console.error("Error fetching products from DB:", error);
    return [];
  }
}

export async function getDbProductBySlug(slug: string) {
  try {
    return await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
      },
    });
  } catch (error) {
    console.error(`Error fetching product [${slug}] from DB:`, error);
    return null;
  }
}

export async function getDbRelatedProducts(categorySlug: string, currentProductId: string, limit = 4) {
  try {
    return await prisma.product.findMany({
      where: {
        categorySlug,
        id: { not: currentProductId },
        inStock: true,
      },
      take: limit,
    });
  } catch (error) {
    console.error("Error fetching related products from DB:", error);
    return [];
  }
}

export async function searchDbProducts(query: string, limit = 8) {
  if (!query || query.trim().length === 0) return [];
  try {
    return await prisma.product.findMany({
      where: {
        inStock: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { categoryName: { contains: query, mode: "insensitive" } },
          { shortDesc: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      take: limit,
    });
  } catch (error) {
    console.error("Error searching products in DB:", error);
    return [];
  }
}
