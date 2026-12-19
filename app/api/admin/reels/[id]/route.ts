import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const existing = await prisma.reel.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Reel not found" }, { status: 404 });
    }

    if (typeof body.productId === "string" && body.productId.trim()) {
      const prod = await prisma.product.findUnique({
        where: { id: body.productId.trim() },
        select: { id: true },
      });
      if (!prod) {
        return NextResponse.json({ error: "Linked product not found" }, { status: 400 });
      }
    }

    const updatedReel = await prisma.reel.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.reelUrl !== undefined && { reelUrl: body.reelUrl }),
        ...(body.videoUrl !== undefined && { videoUrl: body.videoUrl || null }),
        ...(body.thumbnailUrl !== undefined && { thumbnailUrl: body.thumbnailUrl }),
        ...(body.caption !== undefined && { caption: body.caption || null }),
        ...(body.productId !== undefined && { productId: body.productId || null }),
        ...(body.isActive !== undefined && { isActive: Boolean(body.isActive) }),
        ...(body.orderIndex !== undefined && { orderIndex: Number(body.orderIndex) }),
      },
      include: {
        product: {
          select: {
            id: true,
            slug: true,
            title: true,
            price: true,
            images: true,
          },
        },
      },
    });

    try {
      revalidatePath("/");
    } catch {
      // ignore revalidation warning
    }

    return NextResponse.json({ success: true, reel: updatedReel });
  } catch (error) {
    console.error("Admin update reel error:", error);
    return NextResponse.json({ error: "Failed to update reel" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const existing = await prisma.reel.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Reel not found" }, { status: 404 });
    }

    await prisma.reel.delete({
      where: { id },
    });

    try {
      revalidatePath("/");
    } catch {
      // ignore revalidation warning
    }

    return NextResponse.json({ success: true, message: "Reel deleted successfully" });
  } catch (error) {
    console.error("Admin delete reel error:", error);
    return NextResponse.json({ error: "Failed to delete reel" }, { status: 500 });
  }
}
