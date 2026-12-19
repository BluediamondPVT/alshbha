import "dotenv/config";
import { prisma } from "../lib/prisma";

async function seedReels() {
  console.log("🎬 Seeding Instagram / Atelier Reels...");

  // Fetch some real products from database to link
  const products = await prisma.product.findMany({
    take: 5,
    select: { id: true, title: true, slug: true, images: true, price: true },
  });

  const sampleReels = [
    {
      title: "Royal Ivory Groom Sherwani Debut",
      reelUrl: "https://www.instagram.com/reel/C8_alsh_sherwani/",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-tailor-working-on-a-suit-41484-large.mp4",
      thumbnailUrl: products[0]?.images?.[0] || "/images/shop/gallery/gallery-7.jpg",
      caption: "Pure Zardozi craftsmanship on raw silk, tailored for the grand royal groom wedding entry. ✨👑",
      productId: products[0]?.id || null,
      orderIndex: 1,
      isActive: true,
    },
    {
      title: "Midnight Velvet Tuxedo Fitting",
      reelUrl: "https://www.instagram.com/reel/C8_alsh_tuxedo/",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-groom-putting-on-his-suit-jacket-41483-large.mp4",
      thumbnailUrl: products[1]?.images?.[0] || "/images/shop/gallery/gallery-3.jpg",
      caption: "Sleek satin peak lapels paired with imported Italian velvet for a modern reception look.",
      productId: products[1]?.id || null,
      orderIndex: 2,
      isActive: true,
    },
    {
      title: "Bespoke Indo-Western Trail Look",
      reelUrl: "https://www.instagram.com/reel/C8_alsh_indowestern/",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-fashion-model-showing-off-an-outfit-39879-large.mp4",
      thumbnailUrl: products[2]?.images?.[0] || "/images/shop/gallery/gallery-5.jpg",
      caption: "Asymmetrical hemline with antique gold embroidery. Redefining contemporary luxury groom wear.",
      productId: products[2]?.id || null,
      orderIndex: 3,
      isActive: true,
    },
    {
      title: "Handcrafted Zardozi In The Making",
      reelUrl: "https://www.instagram.com/reel/C8_alsh_craft/",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-close-up-of-hands-sewing-a-fabric-41482-large.mp4",
      thumbnailUrl: products[3]?.images?.[0] || "/images/shop/gallery/gallery-8.jpg",
      caption: "Behind the seams: Over 120 hours of intricate needlework by master artisans in our Jaipur atelier.",
      productId: products[3]?.id || null,
      orderIndex: 4,
      isActive: true,
    },
    {
      title: "Festive Embroidered Bandi Set",
      reelUrl: "https://www.instagram.com/reel/C8_alsh_bandi/",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-man-in-a-traditional-suit-posing-41480-large.mp4",
      thumbnailUrl: products[4]?.images?.[0] || "/images/shop/gallery/gallery-6.jpg",
      caption: "The ultimate Mehendi & Sangeet statement. Lightweight raw silk with tone-on-tone resham work.",
      productId: products[4]?.id || null,
      orderIndex: 5,
      isActive: true,
    },
  ];

  for (const r of sampleReels) {
    await prisma.reel.create({
      data: r,
    });
  }

  console.log(`✅ Seeded ${sampleReels.length} Instagram Reels successfully!`);
}

seedReels()
  .catch((e) => {
    console.error("❌ Seeding reels failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
