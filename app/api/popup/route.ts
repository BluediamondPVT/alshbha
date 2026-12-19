import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      return NextResponse.json({
        success: true,
        settings: {
          popupImage: "/images/item/banner-newleter.jpg",
          popupTitle: "Don't miss out",
          popupSubtitle: "Be the first one to get the new product at early bird prices.",
          popupActive: true,
        },
      });
    }

    return NextResponse.json(
      { success: true, settings },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      }
    );
  } catch (error: unknown) {
    console.error("Fetch popup settings error:", error);
    return NextResponse.json(
      {
        success: true,
        settings: {
          popupImage: "/images/item/banner-newleter.jpg",
          popupTitle: "Don't miss out",
          popupSubtitle: "Be the first one to get the new product at early bird prices.",
          popupActive: true,
        },
      }
    );
  }
}
