import React from "react";
import type { Metadata } from "next";

// Modular Section Components
import AboutHero from "@/components/about/AboutHero";
import HeritageSection from "@/components/about/HeritageSection";
import PhilosophySection from "@/components/about/PhilosophySection";
import HallmarksGrid from "@/components/about/HallmarksGrid";
import BespokeJourney from "@/components/about/BespokeJourney";
import AboutTestimonial from "@/components/about/AboutTestimonial";
import AboutLookbook from "@/components/about/AboutLookbook";

export const metadata: Metadata = {
  title: "About Our Royal Atelier | Alsh Designer Menswear",
  description:
    "Discover the heritage, imperial craftsmanship, and bespoke sartorial journey behind Alsh Designer royal menswear and heirloom groom couture.",
};

export default function AboutPage() {
  return (
    <div className="alsh-about-page">
      {/* 1. Royal About Hero Banner & Stats */}
      <AboutHero />

      {/* 2. Heritage & Atelier Provenance */}
      <HeritageSection />

      {/* 3. Sartorial Philosophy */}
      <PhilosophySection />

      {/* 4. Atelier Standards & Hallmarks */}
      <HallmarksGrid />

      {/* 5. 4-Step Bespoke Couture Journey */}
      <BespokeJourney />

      {/* 6. Royal Groom Testimonial */}
      <AboutTestimonial />

      <div className="container">
        <div className="line" />
      </div>

      {/* 7. Royal Lookbook Showcase */}
      <AboutLookbook />
    </div>
  );
}
