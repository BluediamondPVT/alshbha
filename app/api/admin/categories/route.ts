import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// -------------------------------------------------------------
// GET /api/admin/categories
// Fetch all categories with product counts
// -------------------------------------------------------------
export async function GET() {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "asc" },
      take: 100,
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return NextResponse.json({ success: true, categories });
  } catch (error) {
    console.error("Admin fetch categories error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// POST /api/admin/categories
// Create a new atelier category / collection
// -------------------------------------------------------------
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { name, slug: customSlug, subtitle, bannerImg } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json({ success: false, error: "Category name is required" }, { status: 400 });
    }

    // Slug generation and uniqueness check
    const baseSlug = (customSlug?.trim() ? slugify(customSlug) : slugify(name)) || "collection";
    let finalSlug = baseSlug;
    let conflict = await prisma.category.findUnique({ where: { slug: finalSlug } });
    let counter = 1;
    while (conflict) {
      finalSlug = `${baseSlug}-${counter}`;
      conflict = await prisma.category.findUnique({ where: { slug: finalSlug } });
      counter++;
    }

    const newCategory = await prisma.category.create({
      data: {
        slug: finalSlug,
        name: name.trim(),
        subtitle: subtitle?.trim() || `Explore our exclusive ${name.trim()} collection handcrafted for weddings & grand celebrations.`,
        bannerImg: bannerImg?.trim() || "/images/shop/file/lookbook-sherwani.jpg",
      },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    try {
      revalidatePath("/");
      revalidatePath("/collections");
      revalidatePath(`/collections/${finalSlug}`);
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({ success: true, category: newCategory });
  } catch (error) {
    console.error("Admin create category error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create category" },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// PATCH /api/admin/categories
// Update an existing category & synchronize product category names
// -------------------------------------------------------------
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { id, name, subtitle, bannerImg } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 });
    }

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }

    const dataToUpdate: Prisma.CategoryUpdateInput = {};
    if (name && typeof name === "string") {
      dataToUpdate.name = name.trim();
    }
    if (typeof subtitle === "string") {
      dataToUpdate.subtitle = subtitle.trim();
    }
    if (typeof bannerImg === "string") {
      dataToUpdate.bannerImg = bannerImg.trim();
    }

    const updated = await prisma.category.update({
      where: { id },
      data: dataToUpdate,
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    // If the category name was changed, sync categoryName in all associated products
    if (dataToUpdate.name && dataToUpdate.name !== existing.name) {
      await prisma.product.updateMany({
        where: { categorySlug: existing.slug },
        data: { categoryName: dataToUpdate.name },
      });
    }

    try {
      revalidatePath("/");
      revalidatePath("/collections");
      revalidatePath(`/collections/${existing.slug}`);
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({ success: true, category: updated });
  } catch (error) {
    console.error("Admin update category error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update category" },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// DELETE /api/admin/categories
// Safely delete an empty category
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
      return NextResponse.json({ success: false, error: "Category ID is required" }, { status: 400 });
    }

    const existing = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }

    // Safety guard: Prevent deleting category if products belong to it
    if (existing._count.products > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot delete "${existing.name}". It currently has ${existing._count.products} active piece(s). Please reassign or delete those pieces first.`,
        },
        { status: 400 }
      );
    }

    await prisma.category.delete({
      where: { id },
    });

    try {
      revalidatePath("/");
      revalidatePath("/collections");
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    console.error("Admin delete category error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete category" },
      { status: 500 }
    );
  }
}
