export interface HeroZoomPoint {
  id: string;
  x: number; // Percentage 0-100 on garment image
  y: number; // Percentage 0-100 on garment image
  zoom: number; // Scale factor e.g. 2.2 - 3.5
  tag: string; // Small eyebrow label in floating tooltip e.g. "ARTISAN ZARDOZI"
  title: string; // Step & tooltip heading e.g. "Shoulder Bullion Floral Work"
  desc: string; // Step & tooltip description
  bannerTag: string; // Top floating pill tag e.g. "SHOULDER FLORAL ZARDOZI"
  bannerDesc: string; // Top floating pill subtitle
}

export interface HeroConfig {
  eyebrow: string;
  titleLine1: string;
  titleItalic: string;
  description: string;
  overviewTitle: string;
  overviewDesc: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  backgroundImage: string;
  garmentImage: string;
  points: HeroZoomPoint[];
}

export const DEFAULT_HERO_CONFIG: HeroConfig = {
  eyebrow: "Royal Bespoke Atelier • 2026",
  titleLine1: "The Art of Bespoke",
  titleItalic: "Handcrafted Embroidery",
  description:
    "Masterfully tailored for royalty. Each creation combines imperial zardozi, hand-stitched bullion gold filament, and antique floral motifs on premium Italian suiting fabric.",
  overviewTitle: "Master Silhouette",
  overviewDesc:
    "Full bespoke tuxedo blazer with structured shoulder cut, sculpted waistline, and matching hand-embellished accessories.",
  primaryCtaLabel: "Customise with Designer",
  primaryCtaHref: "whatsapp",
  secondaryCtaLabel: "Explore Collection",
  secondaryCtaHref: "/collections/mens-wear",
  backgroundImage: "/images/slider/couture-hero-bg.jpg",
  garmentImage: "/coat/coat-bg.png",
  points: [
    {
      id: "point-1",
      x: 74,
      y: 26,
      zoom: 2.85,
      tag: "ARTISAN ZARDOZI",
      title: "Shoulder Bullion Floral Work",
      desc: "180+ hours of hand-stitched gold bullion and floral crystal cluster.",
      bannerTag: "SHOULDER FLORAL ZARDOZI",
      bannerDesc: "180+ Hours Handcrafted Gold Bullion Work",
    },
    {
      id: "point-2",
      x: 84,
      y: 78,
      zoom: 2.95,
      tag: "CUFF MOTIF",
      title: "Hand-Embroidered Sleeve Detail",
      desc: "Intricate floral metallic thread motif along the structured cuff.",
      bannerTag: "CUFF FLORAL MOTIF",
      bannerDesc: "Artisan Metallic Thread Detailing",
    },
  ],
};

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function normalizeHeroConfig(raw: unknown): HeroConfig {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_HERO_CONFIG;
  }

  const obj = raw as Partial<HeroConfig>;
  const rawPoints = Array.isArray(obj.points) ? obj.points : [];

  const points: HeroZoomPoint[] = rawPoints
    .slice(0, 4)
    .map((pt, idx) => {
      const fallback = DEFAULT_HERO_CONFIG.points[idx] || DEFAULT_HERO_CONFIG.points[0];
      const xNum = Number(pt?.x);
      const yNum = Number(pt?.y);
      const zoomNum = Number(pt?.zoom);

      return {
        id: typeof pt?.id === "string" && pt.id.trim() ? pt.id.trim() : `point-${idx + 1}`,
        x: Number.isFinite(xNum) ? Math.round(clamp(xNum, 5, 95) * 10) / 10 : fallback.x,
        y: Number.isFinite(yNum) ? Math.round(clamp(yNum, 5, 95) * 10) / 10 : fallback.y,
        zoom: Number.isFinite(zoomNum) ? Math.round(clamp(zoomNum, 1.5, 4.0) * 100) / 100 : fallback.zoom,
        tag: typeof pt?.tag === "string" && pt.tag.trim() ? pt.tag.trim() : fallback.tag,
        title: typeof pt?.title === "string" && pt.title.trim() ? pt.title.trim() : `Detail Point ${idx + 1}`,
        desc: typeof pt?.desc === "string" && pt.desc.trim() ? pt.desc.trim() : fallback.desc,
        bannerTag:
          typeof pt?.bannerTag === "string" && pt.bannerTag.trim()
            ? pt.bannerTag.trim()
            : typeof pt?.tag === "string" && pt.tag.trim()
              ? pt.tag.trim()
              : fallback.bannerTag,
        bannerDesc:
          typeof pt?.bannerDesc === "string" && pt.bannerDesc.trim()
            ? pt.bannerDesc.trim()
            : typeof pt?.title === "string" && pt.title.trim()
              ? pt.title.trim()
              : fallback.bannerDesc,
      };
    });

  return {
    eyebrow:
      typeof obj.eyebrow === "string" && obj.eyebrow.trim()
        ? obj.eyebrow.trim()
        : DEFAULT_HERO_CONFIG.eyebrow,
    titleLine1:
      typeof obj.titleLine1 === "string" && obj.titleLine1.trim()
        ? obj.titleLine1.trim()
        : DEFAULT_HERO_CONFIG.titleLine1,
    titleItalic:
      typeof obj.titleItalic === "string" && obj.titleItalic.trim()
        ? obj.titleItalic.trim()
        : DEFAULT_HERO_CONFIG.titleItalic,
    description:
      typeof obj.description === "string" && obj.description.trim()
        ? obj.description.trim()
        : DEFAULT_HERO_CONFIG.description,
    overviewTitle:
      typeof obj.overviewTitle === "string" && obj.overviewTitle.trim()
        ? obj.overviewTitle.trim()
        : DEFAULT_HERO_CONFIG.overviewTitle,
    overviewDesc:
      typeof obj.overviewDesc === "string" && obj.overviewDesc.trim()
        ? obj.overviewDesc.trim()
        : DEFAULT_HERO_CONFIG.overviewDesc,
    primaryCtaLabel:
      typeof obj.primaryCtaLabel === "string" && obj.primaryCtaLabel.trim()
        ? obj.primaryCtaLabel.trim()
        : DEFAULT_HERO_CONFIG.primaryCtaLabel,
    primaryCtaHref:
      typeof obj.primaryCtaHref === "string" && obj.primaryCtaHref.trim()
        ? obj.primaryCtaHref.trim()
        : DEFAULT_HERO_CONFIG.primaryCtaHref,
    secondaryCtaLabel:
      typeof obj.secondaryCtaLabel === "string" && obj.secondaryCtaLabel.trim()
        ? obj.secondaryCtaLabel.trim()
        : DEFAULT_HERO_CONFIG.secondaryCtaLabel,
    secondaryCtaHref:
      typeof obj.secondaryCtaHref === "string" && obj.secondaryCtaHref.trim()
        ? obj.secondaryCtaHref.trim()
        : DEFAULT_HERO_CONFIG.secondaryCtaHref,
    backgroundImage:
      typeof obj.backgroundImage === "string" && obj.backgroundImage.trim()
        ? obj.backgroundImage.trim()
        : DEFAULT_HERO_CONFIG.backgroundImage,
    garmentImage:
      typeof obj.garmentImage === "string" && obj.garmentImage.trim()
        ? obj.garmentImage.trim()
        : DEFAULT_HERO_CONFIG.garmentImage,
    points: points.length > 0 ? points : DEFAULT_HERO_CONFIG.points,
  };
}
