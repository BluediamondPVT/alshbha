import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

// Helper to sanitize strings into URL-safe slugs
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// -------------------------------------------------------------
// GET /api/admin/products
// Fetch all products with search, category filtering, stock filter, and categories list
// -------------------------------------------------------------
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const categorySlug = searchParams.get("category")?.trim() || "";
    const inStock = searchParams.get("inStock");
    const sort = searchParams.get("sort") || "newest";
    const take = Math.min(Math.max(1, Number(searchParams.get("take")) || 100), 200);
    const skip = Math.max(0, Number(searchParams.get("skip")) || 0);

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
        { shortDesc: { contains: search, mode: "insensitive" } },
      ];
    }

    if (categorySlug && categorySlug !== "all") {
      where.categorySlug = categorySlug;
    }

    if (inStock === "true") {
      where.inStock = true;
    } else if (inStock === "false") {
      where.inStock = false;
    }

    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
    if (sort === "oldest") orderBy = { createdAt: "asc" };
    if (sort === "price-asc") orderBy = { price: "asc" };
    if (sort === "price-desc") orderBy = { price: "desc" };
    if (sort === "title") orderBy = { title: "asc" };

    const [products, total, categories] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        take,
        skip,
        include: {
          category: {
            select: { name: true, slug: true },
          },
        },
      }),
      prisma.product.count({ where }),
      prisma.category.findMany({
        orderBy: { name: "asc" },
        select: { id: true, name: true, slug: true },
      }),
    ]);

    return NextResponse.json({
      success: true,
      products,
      total,
      categories,
    });
  } catch (error) {
    console.error("Admin fetch products error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// POST /api/admin/products
// Create a new bespoke product
// -------------------------------------------------------------
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      slug: customSlug,
      categorySlug,
      price,
      originalPrice,
      images = [],
      sizes = ["38", "40", "42", "44"],
      colors = [],
      badge,
      shortDesc,
      description,
      packageIncludes = [],
      craftsmanship = [],
      materials = [],
      isFeatured = false,
      inStock = true,
    } = body;

    // Validation
    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json({ success: false, error: "Title is required" }, { status: 400 });
    }

    if (!categorySlug) {
      return NextResponse.json({ success: false, error: "Category is required" }, { status: 400 });
    }

    const category = await prisma.category.findUnique({
      where: { slug: categorySlug },
    });

    if (!category) {
      return NextResponse.json({ success: false, error: "Invalid category selected" }, { status: 400 });
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return NextResponse.json({ success: false, error: "Valid price is required" }, { status: 400 });
    }

    const parsedOriginalPrice = originalPrice ? parseFloat(originalPrice) : null;

    // Generate unique slug
    const baseSlug = (customSlug?.trim() ? slugify(customSlug) : slugify(title)) || "piece";
    let finalSlug = baseSlug;
    let slugConflict = await prisma.product.findUnique({ where: { slug: finalSlug } });
    let counter = 1;
    while (slugConflict) {
      finalSlug = `${baseSlug}-${counter}`;
      slugConflict = await prisma.product.findUnique({ where: { slug: finalSlug } });
      counter++;
    }

    // Generate unique ID
    const newId = `pro_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const newProduct = await prisma.product.create({
      data: {
        id: newId,
        slug: finalSlug,
        title: title.trim(),
        categorySlug: category.slug,
        categoryName: category.name,
        price: parsedPrice,
        originalPrice: parsedOriginalPrice,
        images: Array.isArray(images) && images.length > 0 ? images : ["/images/logo.png"],
        sizes: Array.isArray(sizes) ? sizes : ["38", "40", "42", "44"],
        colors: Array.isArray(colors) ? colors : [],
        badge: badge?.trim() || null,
        shortDesc: shortDesc?.trim() || `${title.trim()} handcrafted by Alsh Designer atelier.`,
        description: description?.trim() || shortDesc?.trim() || `${title.trim()} crafted with exquisite royal detailing.`,
        packageIncludes: Array.isArray(packageIncludes) ? packageIncludes : [],
        craftsmanship: Array.isArray(craftsmanship) ? craftsmanship : [],
        materials: Array.isArray(materials) ? materials : [],
        isFeatured: Boolean(isFeatured),
        inStock: Boolean(inStock),
      },
    });

    // Revalidate customer storefront routes
    try {
      revalidatePath("/");
      revalidatePath("/collections");
      revalidatePath(`/collections/${category.slug}`);
      revalidatePath(`/products/${finalSlug}`);
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error) {
    console.error("Admin create product error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create product" },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// PATCH /api/admin/products
// Update an existing product
// -------------------------------------------------------------
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    const dataToUpdate: Prisma.ProductUncheckedUpdateInput = {};

    if (updates.title && typeof updates.title === "string") {
      dataToUpdate.title = updates.title.trim();
    }

    if (updates.categorySlug && updates.categorySlug !== existing.categorySlug) {
      const category = await prisma.category.findUnique({
        where: { slug: updates.categorySlug },
      });
      if (!category) {
        return NextResponse.json({ success: false, error: "Invalid category" }, { status: 400 });
      }
      dataToUpdate.categorySlug = category.slug;
      dataToUpdate.categoryName = category.name;
    }

    if (updates.price !== undefined) {
      const parsedPrice = parseFloat(updates.price);
      if (isNaN(parsedPrice) || parsedPrice <= 0) {
        return NextResponse.json({ success: false, error: "Valid price is required" }, { status: 400 });
      }
      dataToUpdate.price = parsedPrice;
    }

    if (updates.originalPrice !== undefined) {
      dataToUpdate.originalPrice = updates.originalPrice ? parseFloat(updates.originalPrice) : null;
    }

    if (Array.isArray(updates.images)) {
      dataToUpdate.images = updates.images;
    }

    if (Array.isArray(updates.sizes)) {
      dataToUpdate.sizes = updates.sizes;
    }

    if (Array.isArray(updates.colors)) {
      dataToUpdate.colors = updates.colors;
    }

    if (updates.badge !== undefined) {
      dataToUpdate.badge =
        typeof updates.badge === "string" ? updates.badge.trim() || null : null;
    }

    if (typeof updates.shortDesc === "string") {
      dataToUpdate.shortDesc = updates.shortDesc.trim();
    }

    if (typeof updates.description === "string") {
      dataToUpdate.description = updates.description.trim();
    }

    if (Array.isArray(updates.packageIncludes)) {
      dataToUpdate.packageIncludes = updates.packageIncludes;
    }

    if (Array.isArray(updates.craftsmanship)) {
      dataToUpdate.craftsmanship = updates.craftsmanship;
    }

    if (Array.isArray(updates.materials)) {
      dataToUpdate.materials = updates.materials;
    }

    if (typeof updates.isFeatured === "boolean") {
      dataToUpdate.isFeatured = updates.isFeatured;
    }

    if (typeof updates.inStock === "boolean") {
      dataToUpdate.inStock = updates.inStock;
    }

    const updated = await prisma.product.update({
      where: { id },
      data: dataToUpdate,
    });

    // Revalidate customer storefront
    try {
      revalidatePath("/");
      revalidatePath("/collections");
      revalidatePath(`/collections/${updated.categorySlug}`);
      revalidatePath(`/products/${updated.slug}`);
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    console.error("Admin update product error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update product" },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// DELETE /api/admin/products
// Delete a product safely
// -------------------------------------------------------------
export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");

    if (!id) {
      const body = await req.json().catch(() => ({}));
      id = body.id;
    }

    if (!id) {
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    // Prisma relation definitions:
    // orderItems -> onDelete: SetNull
    // reels -> onDelete: SetNull
    // wishlists -> onDelete: Cascade
    // Safe to delete!
    await prisma.product.delete({
      where: { id },
    });

    // Revalidate paths
    try {
      revalidatePath("/");
      revalidatePath("/collections");
      revalidatePath(`/collections/${existing.categorySlug}`);
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    console.error("Admin delete product error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
