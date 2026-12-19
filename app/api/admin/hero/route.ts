import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";
import { normalizeHeroConfig } from "@/lib/heroConfig";
import { getHeroConfig } from "@/lib/db/hero";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const heroConfig = await getHeroConfig();
    return NextResponse.json({ success: true, heroConfig });
  } catch (error) {
    console.error("Admin fetch heroConfig error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to load hero configuration" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string } | undefined)?.role;
    if (role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const normalized = normalizeHeroConfig(body?.heroConfig ?? body);

    if (normalized.points.length < 1 || normalized.points.length > 4) {
      return NextResponse.json(
        { success: false, error: "Please configure between 1 and 4 zoom points." },
        { status: 400 }
      );
    }

    const jsonPayload = normalized as unknown as Prisma.InputJsonValue;

    await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: { heroConfig: jsonPayload },
      create: {
        id: "default",
        heroConfig: jsonPayload,
      },
    });

    try {
      revalidatePath("/");
    } catch (e) {
      console.warn("Revalidation warning:", e);
    }

    return NextResponse.json({
      success: true,
      heroConfig: normalized,
      message: "Hero showcase published to live store!",
    });
  } catch (error) {
    console.error("Admin save heroConfig error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save hero configuration" },
      { status: 500 }
    );
  }
}
