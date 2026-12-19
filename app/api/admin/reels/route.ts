import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const reels = await prisma.reel.findMany({
      orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
      take: 100,
      include: {
        product: {
          select: {
            id: true,
            slug: true,
            title: true,
            price: true,
            images: true,
            categoryName: true,
          },
        },
      },
    });

    return NextResponse.json({ success: true, reels });
  } catch (error) {
    console.error("Admin fetch reels error:", error);
    return NextResponse.json({ error: "Failed to fetch reels" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      reelUrl,
      videoUrl,
      thumbnailUrl,
      caption,
      productId,
      isActive = true,
      orderIndex = 0,
    } = body;

    const finalReelUrl = reelUrl?.trim() || "https://www.instagram.com/alsh_designer/";
    const finalThumbnailUrl = thumbnailUrl?.trim() || "/images/logo.png";

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    let validProductId: string | null = null;
    if (typeof productId === "string" && productId.trim()) {
      const prod = await prisma.product.findUnique({
        where: { id: productId.trim() },
        select: { id: true },
      });
      if (!prod) {
        return NextResponse.json({ error: "Linked product not found" }, { status: 400 });
      }
      validProductId = prod.id;
    }

    const newReel = await prisma.reel.create({
      data: {
        title: title.trim(),
        reelUrl: finalReelUrl,
        videoUrl: typeof videoUrl === "string" ? videoUrl.trim() || null : null,
        thumbnailUrl: finalThumbnailUrl,
        caption: typeof caption === "string" ? caption.trim() || null : null,
        productId: validProductId,
        isActive: Boolean(isActive),
        orderIndex: Number(orderIndex) || 0,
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

    return NextResponse.json({ success: true, reel: newReel }, { status: 201 });
  } catch (error) {
    console.error("Admin create reel error:", error);
    return NextResponse.json({ error: "Failed to create reel" }, { status: 500 });
  }
}
