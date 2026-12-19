import { NextRequest, NextResponse } from "next/server";
import { uploadBufferToR2, getPresignedUploadUrl } from "@/lib/r2";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

const ALLOWED_UPLOAD_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "video/quicktime", // iPhone .mov
];

const ALLOWED_FOLDERS = new Set([
  "products",
  "categories",
  "reels",
  "reels-posters",
  "popup",
  "banners",
  "hero",
]);

function normalizeFolder(rawFolder: unknown): string | null {
  if (typeof rawFolder !== "string") return null;
  const cleaned = rawFolder.trim().toLowerCase();
  return ALLOWED_FOLDERS.has(cleaned) ? cleaned : null;
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const role = (session?.user as { role?: string })?.role;
    if (role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin privileges required for uploads." },
        { status: 401 }
      );
    }

    const contentType = req.headers.get("content-type") || "";

    // 1. If JSON request, client is asking for a presigned upload URL
    if (contentType.includes("application/json")) {
      const body = await req.json();
      const { filename, fileType = "image/webp", folder = "products" } = body;

      if (!filename || typeof filename !== "string") {
        return NextResponse.json(
          { error: "Filename is required" },
          { status: 400 }
        );
      }

      if (typeof fileType !== "string" || !ALLOWED_UPLOAD_TYPES.includes(fileType)) {
        return NextResponse.json(
          { error: "Invalid fileType. Supported formats: JPG, PNG, WEBP, AVIF, SVG, MP4, WEBM, MOV." },
          { status: 400 }
        );
      }

      const safeFolder = normalizeFolder(folder);
      if (!safeFolder) {
        return NextResponse.json(
          { error: "Invalid upload folder." },
          { status: 400 }
        );
      }

      const sanitized = filename
        .toLowerCase()
        .replace(/[^a-z0-9.-]/g, "-")
        .replace(/-+/g, "-");
      const key = `${safeFolder}/${Date.now()}-${sanitized}`;

      const presigned = await getPresignedUploadUrl({
        key,
        contentType: fileType,
      });

      return NextResponse.json({
        success: true,
        uploadUrl: presigned.uploadUrl,
        publicUrl: presigned.publicUrl,
        key: presigned.key,
      });
    }

    // 2. If Multipart Form Data, client uploaded a file directly
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const safeFolder = normalizeFolder(formData.get("folder") || "products");

      if (!safeFolder) {
        return NextResponse.json(
          { error: "Invalid upload folder." },
          { status: 400 }
        );
      }

      if (!file) {
        return NextResponse.json(
          { error: "No file was provided in form data" },
          { status: 400 }
        );
      }

      if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: "Invalid file type. Supported formats: JPG, PNG, WEBP, AVIF, MP4, WEBM, MOV." },
          { status: 400 }
        );
      }

      // Max limit: 50MB for videos, 15MB for images
      const maxSize = file.type.startsWith("video/") ? 50 * 1024 * 1024 : 15 * 1024 * 1024;
      if (file.size > maxSize) {
        return NextResponse.json(
          { error: `File exceeds ${file.type.startsWith("video/") ? "50MB" : "15MB"} maximum size limit.` },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const sanitized = file.name
        .toLowerCase()
        .replace(/[^a-z0-9.-]/g, "-")
        .replace(/-+/g, "-");
      const key = `${safeFolder}/${Date.now()}-${sanitized}`;

      const uploaded = await uploadBufferToR2({
        buffer,
        key,
        contentType: file.type,
      });

      return NextResponse.json({
        success: true,
        publicUrl: uploaded.publicUrl,
        key: uploaded.key,
      });
    }

    return NextResponse.json(
      { error: "Unsupported Content-Type. Must be application/json or multipart/form-data." },
      { status: 415 }
    );
  } catch (error) {
    console.error("Upload API Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error during upload" },
      { status: 500 }
    );
  }
}
