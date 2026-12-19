import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const take = Math.min(Math.max(1, Number(searchParams.get("take")) || 100), 200);
    const skip = Math.max(0, Number(searchParams.get("skip")) || 0);

    const leads = await prisma.vipLead.findMany({
      orderBy: { createdAt: "desc" },
      take,
      skip,
    });

    return NextResponse.json({ success: true, leads });
  } catch (error) {
    console.error("Admin fetch VIP leads error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch VIP leads" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing lead ID" }, { status: 400 });
    }

    await prisma.vipLead.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Lead removed" });
  } catch (error) {
    console.error("Admin delete VIP lead error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete VIP lead" },
      { status: 500 }
    );
  }
}
