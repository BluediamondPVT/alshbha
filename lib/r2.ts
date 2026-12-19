import "dotenv/config";
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucketName = process.env.R2_BUCKET_NAME || "alsh-products";
const publicUrl = process.env.R2_PUBLIC_URL || "https://pub-5896f390a7464ef195888850ff39e2d6.r2.dev";

if (!accountId || !accessKeyId || !secretAccessKey) {
  console.warn("⚠️ Warning: Cloudflare R2 credentials are missing from environment variables.");
}

export const r2Client = new S3Client({
  region: "auto",
  endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: accessKeyId || "",
    secretAccessKey: secretAccessKey || "",
  },
  // Essential for Cloudflare R2 compatibility with AWS SDK v3.729+
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});

export const R2_BUCKET_NAME = bucketName;
export const R2_PUBLIC_URL = publicUrl.replace(/\/$/, "");

/**
 * Returns full public URL for an R2 key
 */
export function getR2PublicUrl(key: string): string {
  const cleanKey = key.replace(/^\//, "");
  return `${R2_PUBLIC_URL}/${cleanKey}`;
}

/**
 * Upload a Buffer directly to Cloudflare R2
 */
export async function uploadBufferToR2({
  buffer,
  key,
  contentType = "image/webp",
}: {
  buffer: Buffer | Uint8Array;
  key: string;
  contentType?: string;
}): Promise<{ key: string; publicUrl: string }> {
  const cleanKey = key.replace(/^\//, "");

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: cleanKey,
    Body: buffer,
    ContentType: contentType,
  });

  await r2Client.send(command);

  return {
    key: cleanKey,
    publicUrl: getR2PublicUrl(cleanKey),
  };
}

/**
 * Generate a presigned upload URL for direct client-to-R2 upload
 */
export async function getPresignedUploadUrl({
  key,
  contentType = "image/webp",
  expiresIn = 3600,
}: {
  key: string;
  contentType?: string;
  expiresIn?: number;
}): Promise<{ uploadUrl: string; publicUrl: string; key: string }> {
  const cleanKey = key.replace(/^\//, "");

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: cleanKey,
    ContentType: contentType,
  });

  const uploadUrl = await getSignedUrl(r2Client, command, { expiresIn });

  return {
    uploadUrl,
    publicUrl: getR2PublicUrl(cleanKey),
    key: cleanKey,
  };
}

/**
 * Delete an object from Cloudflare R2
 */
export async function deleteFileFromR2(key: string): Promise<boolean> {
  try {
    const cleanKey = key.replace(/^\//, "");
    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: cleanKey,
    });
    await r2Client.send(command);
    return true;
  } catch (error) {
    console.error(`Failed to delete object [${key}] from R2:`, error);
    return false;
  }
}

/**
 * Check if an object exists in Cloudflare R2
 */
export async function checkFileExistsInR2(key: string): Promise<boolean> {
  try {
    const cleanKey = key.replace(/^\//, "");
    const command = new HeadObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: cleanKey,
    });
    await r2Client.send(command);
    return true;
  } catch {
    return false;
  }
}
