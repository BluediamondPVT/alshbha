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
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    let settings = await prisma.siteSetting.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = {
        id: "default",
        popupImage: "/images/item/banner-newleter.jpg",
        popupTitle: "Don't miss out",
        popupSubtitle: "Be the first one to get the new product at early bird prices.",
        popupActive: true,
        heroConfig: null,
        updatedAt: new Date(),
      };
    }

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.error("Admin fetch popup error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch popup settings" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { popupImage, popupTitle, popupSubtitle, popupActive } = body;

    const finalImage = typeof popupImage === "string" && popupImage.trim() ? popupImage.trim() : "/images/item/banner-newleter.jpg";
    const finalTitle = typeof popupTitle === "string" && popupTitle.trim() ? popupTitle.trim() : "Don't miss out";
    const finalSubtitle = typeof popupSubtitle === "string" ? popupSubtitle.trim() : "Be the first one to get the new product at early bird prices.";
    const finalActive = typeof popupActive === "boolean" ? popupActive : true;

    const updated = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        popupImage: finalImage,
        popupTitle: finalTitle,
        popupSubtitle: finalSubtitle,
        popupActive: finalActive,
      },
      create: {
        id: "default",
        popupImage: finalImage,
        popupTitle: finalTitle,
        popupSubtitle: finalSubtitle,
        popupActive: finalActive,
      },
    });

    try {
      revalidatePath("/");
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({ success: true, settings: updated });
  } catch (error) {
    console.error("Admin save popup error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save popup settings" },
      { status: 500 }
    );
  }
}
