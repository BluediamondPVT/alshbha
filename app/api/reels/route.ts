import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const reels = await prisma.reel.findMany({
      where: { isActive: true },
      orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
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

    return NextResponse.json(
      { success: true, reels },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching reels:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to fetch reels" },
      { status: 500 }
    );
  }
}
