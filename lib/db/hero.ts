import prisma from "@/lib/prisma";
import {
  DEFAULT_HERO_CONFIG,
  HeroConfig,
  normalizeHeroConfig,
} from "@/lib/heroConfig";

export async function getHeroConfig(): Promise<HeroConfig> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { id: "default" },
      select: { heroConfig: true },
    });
    if (!setting?.heroConfig) {
      return DEFAULT_HERO_CONFIG;
    }
    return normalizeHeroConfig(setting.heroConfig);
  } catch (error) {
    console.warn("Falling back to default heroConfig:", error);
    return DEFAULT_HERO_CONFIG;
  }
}
