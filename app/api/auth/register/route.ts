import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

const adminEmails = (
  process.env.ADMIN_EMAIL ||
  "salim.whitestone@gmail.com,eagleinfotechh@gmail.com"
)
  .toLowerCase()
  .split(",")
  .map((e) => e.trim());

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password, phone } = body;

    // 1. Validation
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 2. Check existing user in Neon DB
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      if (existingUser.password) {
        return NextResponse.json(
          { error: "An atelier account with this email already exists. Please log in." },
          { status: 409 }
        );
      } else {
        return NextResponse.json(
          { error: "This email is registered with 1-Click Google Sign-In. Please sign in with Google." },
          { status: 409 }
        );
      }
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Determine role (check master admin whitelist)
    const isMasterAdmin = adminEmails.includes(normalizedEmail);
    const role = isMasterAdmin ? "ADMIN" : "USER";

    // 5. Create user in Neon PostgreSQL
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role,
        phone: phone ? String(phone).trim() : null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Royal atelier account created successfully.",
        user,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Failed to create account. Please try again later." },
      { status: 500 }
    );
  }
}
