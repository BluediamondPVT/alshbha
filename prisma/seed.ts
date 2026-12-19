import "dotenv/config";
import prisma from "../lib/prisma";

async function main() {
  const [productCount, categoryCount] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
  ]);
  console.log(`✨ Neon PostgreSQL is active and fully seeded with ${productCount} products across ${categoryCount} categories.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
