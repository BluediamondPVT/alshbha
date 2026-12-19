import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawPhone = body?.phone;

    if (!rawPhone || typeof rawPhone !== "string") {
      return NextResponse.json(
        { success: false, error: "Valid mobile number is required" },
        { status: 400 }
      );
    }

    // Sanitize phone number (keep digits and optional leading plus)
    const cleanedPhone = rawPhone.trim().replace(/[^\d+]/g, "");

    // Validate length (minimum 10 digits)
    const digitsOnly = cleanedPhone.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid 10-digit mobile number" },
        { status: 400 }
      );
    }

    const leadId = "lead_" + Date.now() + "_" + Math.random().toString(36).substring(2, 8);

    await prisma.vipLead.create({
      data: {
        id: leadId,
        phone: cleanedPhone,
        source: typeof body?.source === "string" && body.source.trim() ? body.source.trim() : "homepage_popup",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Phone number registered successfully",
    });
  } catch (error) {
    console.error("Popup lead submission error:", error);
    return NextResponse.json(
      { success: false, error: "Unable to save mobile number. Please try again." },
      { status: 500 }
    );
  }
}
