"use client";

/**
 * Client-side WebP image compression utility
 * Compresses heavy 5-10MB raw photos to crisp 150-300KB WebP files
 */
export async function compressImageToWebP(
  file: File,
  options?: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
  }
): Promise<File> {
  const maxWidth = options?.maxWidth || 1600;
  const maxHeight = options?.maxHeight || 2000;
  const quality = options?.quality || 0.85;

  return new Promise((resolve, reject) => {
    // If it's already an SVG, no compression needed
    if (file.type === "image/svg+xml") {
      resolve(file);
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calculate aspect-ratio scaling
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file); // fallback to original if canvas fails
          return;
        }

        // Draw image with high quality interpolation
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }

            const cleanBaseName = file.name.replace(/\.[^/.]+$/, "");
            const webpFile = new File([blob], `${cleanBaseName}.webp`, {
              type: "image/webp",
              lastModified: Date.now(),
            });

            console.log(
              `✨ Image Compressed: ${(file.size / 1024).toFixed(0)}KB ➔ ${(webpFile.size / 1024).toFixed(0)}KB (${((1 - webpFile.size / file.size) * 100).toFixed(0)}% saved)`
            );

            resolve(webpFile);
          },
          "image/webp",
          quality
        );
      };

      img.onerror = (err) => reject(err);
    };

    reader.onerror = (err) => reject(err);
  });
}

/**
 * High-level helper: Compresses photo and uploads directly to Cloudflare R2
 */
export async function uploadImageWithAutoCompression(
  file: File,
  folder = "products"
): Promise<{ success: boolean; url: string; key: string }> {
  try {
    // 1. Auto compress on client before uploading
    const compressed = await compressImageToWebP(file);

    // 2. Prepare FormData
    const formData = new FormData();
    formData.append("file", compressed);
    formData.append("folder", folder);

    // 3. Post to /api/upload
    const res = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to upload image");
    }

    const data = await res.json();
    return {
      success: true,
      url: data.publicUrl,
      key: data.key,
    };
  } catch (error) {
    console.error("Upload error:", error);
    throw error;
  }
}
