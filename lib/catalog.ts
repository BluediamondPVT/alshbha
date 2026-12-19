import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export interface Product {
  id: string;
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  price: number;
  originalPrice?: number;
  images: string[];
  sizes: string[];
  colors: string[];
  badge?: string;
  shortDesc: string;
  description: string;
  packageIncludes: string[];
  craftsmanship: string[];
  materials: string[];
  rating: number;
  reviewsCount: number;
  inStock?: boolean;
  isFeatured?: boolean;
}

export interface CategoryMeta {
  title: string;
  subtitle: string;
  bannerImg?: string;
}

type PrismaProductRow = Prisma.ProductGetPayload<{
  include: { category: { select: { name: true; slug: true } } };
}> | Prisma.ProductGetPayload<Record<string, never>>;

// Helper to normalize Prisma database records to the unified storefront Product type
export function mapPrismaProduct(p: PrismaProductRow): Product {
  const categoryRel = "category" in p ? p.category : undefined;
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.categorySlug,
    categoryName: p.categoryName || categoryRel?.name || "Bespoke",
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : undefined,
    images: Array.isArray(p.images) && p.images.length > 0 ? p.images : ["/images/logo.png"],
    sizes: Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : ["38", "40", "42", "44"],
    colors: Array.isArray(p.colors) ? p.colors : [],
    badge: p.badge || undefined,
    shortDesc: p.shortDesc || "",
    description: p.description || "",
    packageIncludes: Array.isArray(p.packageIncludes) ? p.packageIncludes : [],
    craftsmanship: Array.isArray(p.craftsmanship) ? p.craftsmanship : [],
    materials: Array.isArray(p.materials) ? p.materials : [],
    rating: p.rating ? Number(p.rating) : 5.0,
    reviewsCount: p.reviewsCount ? Number(p.reviewsCount) : 0,
    inStock: p.inStock ?? true,
    isFeatured: p.isFeatured ?? false,
  };
}

/**
 * Fetch all products from Neon PostgreSQL
 */
export async function getAllProducts(options?: {
  take?: number;
  skip?: number;
}): Promise<Product[]> {
  try {
    const take = Math.min(Math.max(1, options?.take ?? 100), 200);
    const skip = Math.max(0, options?.skip ?? 0);
    const products = await prisma.product.findMany({
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take,
      skip,
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
    });

    return products.map(mapPrismaProduct);
  } catch (error) {
    console.error("Error fetching all products from database:", error);
    return [];
  }
}

/**
 * Fetch products by category slug
 */
export async function getProductsByCategory(
  categorySlug: string,
  options?: { take?: number; skip?: number }
): Promise<Product[]> {
  try {
    if (categorySlug === "mens-wear") {
      return getAllProducts(options);
    }

    const take = Math.min(Math.max(1, options?.take ?? 100), 200);
    const skip = Math.max(0, options?.skip ?? 0);

    const where: Prisma.ProductWhereInput =
      categorySlug === "sale"
        ? {
            OR: [
              { categorySlug: "sale" },
              { originalPrice: { not: null } },
            ],
          }
        : { categorySlug };

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
    });

    return products.map(mapPrismaProduct);
  } catch (error) {
    console.error(`Error fetching products for category "${categorySlug}":`, error);
    return [];
  }
}

/**
 * Fetch single piece by slug or id
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug: slug }, { id: slug }],
      },
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
    });

    if (!product) return null;
    return mapPrismaProduct(product);
  } catch (error) {
    console.error(`Error fetching product by slug "${slug}":`, error);
    return null;
  }
}

/**
 * Fetch related pieces from the same collection
 */
export async function getRelatedProducts(
  currentSlug: string,
  categorySlug: string,
  limit = 4
): Promise<Product[]> {
  try {
    const products = await prisma.product.findMany({
      where: {
        categorySlug,
        NOT: [{ slug: currentSlug }, { id: currentSlug }],
      },
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return products.map(mapPrismaProduct);
  } catch (error) {
    console.error("Error fetching related products:", error);
    return [];
  }
}

/**
 * Fetch category metadata (title, subtitle, banner) from Neon PostgreSQL
 */
export async function getCategoryMeta(categorySlug: string): Promise<CategoryMeta | null> {
  try {
    if (categorySlug === "mens-wear") {
      return {
        title: "Mens Wear Collection",
        subtitle:
          "Explore our entire master catalogue of luxury Indian menswear, bespoke groom wear, and festive coutures.",
        bannerImg: "/images/shop/file/lookbook-sherwani.jpg",
      };
    }

    const cat = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });

    if (!cat) return null;

    return {
      title: cat.name,
      subtitle:
        cat.subtitle ||
        `Explore our exclusive ${cat.name} collection handcrafted for weddings & grand celebrations.`,
      bannerImg: cat.bannerImg || "/images/shop/file/lookbook-sherwani.jpg",
    };
  } catch (error) {
    console.error(`Error fetching category meta for "${categorySlug}":`, error);
    return null;
  }
}

/**
 * Fetch all categories with product counts
 */
export async function getAllCategories() {
  try {
    return await prisma.category.findMany({
      orderBy: { name: "asc" },
      take: 50,
      include: {
        _count: {
          select: { products: true },
        },
      },
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}
