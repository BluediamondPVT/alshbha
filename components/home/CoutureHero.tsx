"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { WHATSAPP_PHONE } from "@/lib/cartStore";
import { DEFAULT_HERO_CONFIG, type HeroConfig } from "@/lib/heroConfig";

interface CoutureStage {
  name: string;
  step: string;
  desc: string;
  bannerTag: string;
  bannerDesc: string;
}

interface CoutureHeroProps {
  initialConfig?: HeroConfig;
}

export default function CoutureHero({ initialConfig }: CoutureHeroProps) {
  const config = initialConfig || DEFAULT_HERO_CONFIG;
  const containerRef = useRef<HTMLElement>(null);
  const coatMoverRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const contentWrapperRef = useRef<HTMLDivElement>(null);
  const focusBannerRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);

  const [activeStep, setActiveStep] = useState(0);
  const [activePointIdx, setActivePointIdx] = useState<number | null>(null);

  const points = config.points.length > 0 ? config.points : DEFAULT_HERO_CONFIG.points;
  const totalSteps = 1 + points.length;

  const stages: CoutureStage[] = [
    {
      name: config.overviewTitle,
      step: `01 / 0${totalSteps}`,
      desc: config.overviewDesc,
      bannerTag: config.overviewTitle.toUpperCase(),
      bannerDesc: config.titleItalic,
    },
    ...points.map((pt, idx) => ({
      name: pt.title,
      step: `0${idx + 2} / 0${totalSteps}`,
      desc: pt.desc,
      bannerTag: pt.bannerTag,
      bannerDesc: pt.bannerDesc,
    })),
  ];

  useEffect(() => {
    const container = containerRef.current;
    const coatMover = coatMoverRef.current;
    const img = imgRef.current;
    const contentWrapper = contentWrapperRef.current;
    const focusBanner = focusBannerRef.current;
    const progressFill = progressFillRef.current;

    if (!container || !img || !coatMover) return;

    let ticking = false;
    let lastStep = -1;
    let lastPointIdx: number | null = null;

    const updateOnScroll = () => {
      const rect = container.getBoundingClientRect();
      const totalDist = container.offsetHeight - window.innerHeight;
      if (totalDist <= 0) return;

      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalDist));

      if (progressFill) {
        progressFill.style.width = `${progress * 100}%`;
      }

      const isDesktop = window.innerWidth >= 992;
      const ptCount = points.length;
      const firstPt = points[0];
      const lastPt = points[ptCount - 1];

      let nextStep = 0;
      let nextPointIdx: number | null = null;

      if (progress < 0.18) {
        const p1 = progress / 0.18;

        if (contentWrapper) {
          const opacityVal = Math.max(0, 1 - p1 * 1.15);
          const shiftX = isDesktop ? -(p1 * 40) : 0;
          const shiftY = isDesktop ? 0 : -(p1 * 60);
          contentWrapper.style.opacity = opacityVal.toFixed(2);
          contentWrapper.style.transform = isDesktop
            ? `translate3d(${shiftX.toFixed(1)}px, 0, 0)`
            : `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
          contentWrapper.style.pointerEvents = opacityVal < 0.1 ? "none" : "auto";
        }

        if (isDesktop) {
          const centerShift = -(p1 * 26);
          coatMover.style.transform = `translateX(${centerShift.toFixed(2)}vw)`;
          const scale = 1.0 + p1 * 0.3;
          img.style.transform = `scale(${scale.toFixed(3)}) translate3d(0, 0, 0)`;
        } else {
          const mobileY = 48 - p1 * 48;
          coatMover.style.transform = `translateY(${mobileY.toFixed(2)}vh)`;
          const scale = 0.72 + p1 * 0.43;
          img.style.transform = `scale(${scale.toFixed(3)}) translate3d(0, 0, 0)`;
        }

        const originX = 50 + p1 * (firstPt.x - 50);
        const originY = 50 + p1 * (firstPt.y - 50);
        img.style.transformOrigin = `${originX.toFixed(1)}% ${originY.toFixed(1)}%`;

        focusBanner?.classList.remove("active");
        nextStep = 0;
        nextPointIdx = null;
      } else if (progress < 0.78) {
        if (contentWrapper) {
          contentWrapper.style.opacity = "0";
          contentWrapper.style.transform = isDesktop
            ? "translate3d(-40px, 0, 0)"
            : "translate3d(0, -60px, 0)";
          contentWrapper.style.pointerEvents = "none";
        }

        coatMover.style.transform = isDesktop ? "translateX(-26vw)" : "translateY(0vh)";

        const span = 0.6;
        const segLen = span / ptCount;
        const rel = progress - 0.18;
        const segIdx = Math.min(ptCount - 1, Math.floor(rel / segLen));
        const segProgress = Math.min(1, Math.max(0, (rel - segIdx * segLen) / segLen));
        const moveT = Math.min(1, segProgress / 0.35);

        const targetPt = points[segIdx];
        const prevX = segIdx === 0 ? firstPt.x : points[segIdx - 1].x;
        const prevY = segIdx === 0 ? firstPt.y : points[segIdx - 1].y;
        const prevScale =
          segIdx === 0
            ? isDesktop
              ? 1.3
              : 1.15
            : isDesktop
              ? points[segIdx - 1].zoom
              : Math.min(2.6, points[segIdx - 1].zoom * 0.88);

        const targetScale = isDesktop
          ? targetPt.zoom
          : Math.min(2.6, targetPt.zoom * 0.88);

        const curScale = prevScale + moveT * (targetScale - prevScale);
        const curX = prevX + moveT * (targetPt.x - prevX);
        const curY = prevY + moveT * (targetPt.y - prevY);

        img.style.transformOrigin = `${curX.toFixed(1)}% ${curY.toFixed(1)}%`;
        img.style.transform = `scale(${curScale.toFixed(3)}) translate3d(0, 0, 0)`;

        if (focusBanner) {
          const tag = focusBanner.querySelector("#focus-banner-tag");
          const desc = focusBanner.querySelector("#focus-banner-desc");
          if (tag) tag.textContent = targetPt.bannerTag;
          if (desc) desc.textContent = targetPt.bannerDesc;
          if (moveT > 0.2) focusBanner.classList.add("active");
          else focusBanner.classList.remove("active");
        }

        nextStep = segIdx + 1;
        nextPointIdx = moveT > 0.25 ? segIdx : null;
      } else {
        const p4 = Math.min(1, Math.max(0, (progress - 0.78) / 0.22));
        focusBanner?.classList.remove("active");

        const startScale = isDesktop
          ? lastPt.zoom
          : Math.min(2.6, lastPt.zoom * 0.88);
        const targetInitialScale = isDesktop ? 1.0 : 0.72;
        const scale = startScale - p4 * (startScale - targetInitialScale);

        const originX = lastPt.x - p4 * (lastPt.x - 50);
        const originY = lastPt.y - p4 * (lastPt.y - 50);

        img.style.transformOrigin = `${originX.toFixed(1)}% ${originY.toFixed(1)}%`;
        img.style.transform = `scale(${scale.toFixed(3)}) translate3d(0, 0, 0)`;

        if (isDesktop) {
          const centerShift = -(26 - p4 * 26);
          coatMover.style.transform = `translateX(${centerShift.toFixed(2)}vw)`;
        } else {
          const mobileY = p4 * 48;
          coatMover.style.transform = `translateY(${mobileY.toFixed(2)}vh)`;
        }

        if (contentWrapper) {
          const opacityVal = p4;
          const shiftX = isDesktop ? -((1 - p4) * 40) : 0;
          const shiftY = isDesktop ? 0 : -((1 - p4) * 60);
          contentWrapper.style.opacity = opacityVal.toFixed(2);
          contentWrapper.style.transform = isDesktop
            ? `translate3d(${shiftX.toFixed(1)}px, 0, 0)`
            : `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
          contentWrapper.style.pointerEvents = opacityVal < 0.2 ? "none" : "auto";
        }

        nextStep = 0;
        nextPointIdx = null;
      }

      if (nextStep !== lastStep) {
        lastStep = nextStep;
        setActiveStep(nextStep);
      }
      if (nextPointIdx !== lastPointIdx) {
        lastPointIdx = nextPointIdx;
        setActivePointIdx(nextPointIdx);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateOnScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [points]);

  const handleStepperClick = (targetProgress: number) => {
    if (!containerRef.current) return;
    const containerTop =
      containerRef.current.getBoundingClientRect().top + window.scrollY;
    const totalDist = containerRef.current.offsetHeight - window.innerHeight;
    const targetY = containerTop + totalDist * targetProgress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const currentStage = stages[activeStep];

  return (
    <section
      id="couture-scrolly-hero"
      ref={containerRef}
      className="couture-scrolly-container"
    >
      <div
        className="couture-sticky-stage"
        style={
          config.backgroundImage
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(250, 248, 245, 0.92) 0%, rgba(250, 248, 245, 0.72) 45%, rgba(250, 248, 245, 0.35) 100%), url('${config.backgroundImage}')`,
              }
            : undefined
        }
      >
        {/* Luxury Atmosphere Background Layer */}
        <div className="couture-stage-bg">
          <div className="couture-glow-orb" />
        </div>

        {/* Floating Focus Banner */}
        <div
          className="couture-floating-focus"
          id="couture-focus-banner"
          ref={focusBannerRef}
        >
          <span className="focus-sparkle">✦</span>
          <span className="focus-tag" id="focus-banner-tag">
            SHOULDER ZARDOZI
          </span>
          <span className="focus-sep">•</span>
          <span className="focus-desc" id="focus-banner-desc">
            Handcrafted Gold Bullion Floral Vine
          </span>
        </div>

        <div className="container couture-stage-container">
          <div className="row align-items-center w-100 mx-0">
            {/* Left Side: Editorial Storytelling */}
            <div className="col-lg-5 col-12 couture-content-col">
              <div
                className="couture-content-wrapper"
                ref={contentWrapperRef}
              >
                <div className="couture-classic-eyebrow">
                  <span className="eyebrow-mark">◆</span>
                  <span className="eyebrow-text">
                    {config.eyebrow}
                  </span>
                  <span className="eyebrow-line" />
                </div>

                <div className="couture-story-block">
                  <h1 className="couture-classic-title">
                    {config.titleLine1} <br />
                    <span className="couture-title-italic">
                      {config.titleItalic}
                    </span>
                  </h1>
                  <div className="couture-classic-sep" />
                  <p className="couture-classic-desc">
                    {config.description}
                  </p>
                </div>

                <div className="couture-classic-spec">
                  <div className="spec-header">
                    <span className="spec-label">ATELIER SPECIFICATION</span>
                    <span className="spec-step" id="couture-step-num">
                      {currentStage.step}
                    </span>
                  </div>
                  <div className="spec-title" id="couture-step-title">
                    {activeStep === 0 ? config.overviewTitle : currentStage.name}
                  </div>
                  <p className="spec-desc" id="couture-step-desc">
                    {activeStep === 0 ? config.overviewDesc : currentStage.desc}
                  </p>
                </div>

                <div className="couture-classic-actions">
                  {config.primaryCtaHref === "whatsapp" ? (
                    <a
                      href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                        `Hello, I am interested in ${config.titleLine1} ${config.titleItalic}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-classic-noir"
                    >
                      <span>{config.primaryCtaLabel}</span>
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 16 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M3 13L13 3M13 3H5M13 3V11"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  ) : (
                    <Link href={config.primaryCtaHref || "/collections/mens-wear"} className="btn-classic-noir">
                      <span>{config.primaryCtaLabel}</span>
                    </Link>
                  )}
                  <Link href={config.secondaryCtaHref || "/collections/mens-wear"} className="btn-classic-hollow">
                    <span>{config.secondaryCtaLabel}</span>
                  </Link>
                </div>

                <div className="couture-classic-scroll">
                  <span className="scroll-stem">
                    <span className="scroll-stem-bar" />
                  </span>
                  <span className="scroll-prompt-text">
                    Scroll to explore craftsmanship
                  </span>
                </div>
              </div>
            </div>

            {/* Right Side: Organic Floating Coat Cutout Stage */}
            <div className="col-lg-7 col-12 couture-viewport-col">
              <div className="couture-coat-stage" id="couture-coat-stage">
                <div
                  className="couture-coat-mover"
                  id="couture-coat-mover"
                  ref={coatMoverRef}
                >
                  <Image
                    id="couture-hero-image"
                    ref={imgRef}
                    src={config.garmentImage || DEFAULT_HERO_CONFIG.garmentImage}
                    alt={`${config.titleLine1} ${config.titleItalic}`}
                    className="couture-zoom-target"
                    width={900}
                    height={1100}
                    priority
                    sizes="(max-width: 991px) 90vw, 55vw"
                  />

                  {/* Dynamic Admin-Configured Hotspots */}
                  {points.map((pt, idx) => {
                    const isActive = activePointIdx === idx;
                    const flipLeft = pt.x > 62;
                    const nudgeUp = pt.y > 72;
                    return (
                      <div
                        key={pt.id}
                        className={`couture-hotspot ${isActive ? "active" : ""}`}
                        id={`hotspot-${idx + 1}`}
                        style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                      >
                        <div className="hotspot-pulse">
                          <span className="pulse-ring" />
                          <span className="pulse-core" />
                        </div>
                        <div
                          className="hotspot-tooltip"
                          style={
                            flipLeft
                              ? {
                                  left: "auto",
                                  right: "26px",
                                  transform: nudgeUp ? "translateY(-75%)" : "translateY(-50%)",
                                }
                              : nudgeUp
                                ? { transform: "translateY(-75%)" }
                                : undefined
                          }
                        >
                          <div className="tooltip-badge">{pt.tag}</div>
                          <h5>{pt.title}</h5>
                          <p>{pt.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Stage Progress Stepper */}
        <div className="couture-stepper-bar">
          <div className="container d-flex align-items-center justify-content-between">
            <div className="stepper-dots">
              <button
                type="button"
                className={`stepper-btn ${activeStep === 0 ? "active" : ""}`}
                onClick={() => handleStepperClick(0.05)}
              >
                <span className="dot-num">01</span>
                <span className="dot-text">Overview</span>
              </button>
              {points.map((pt, idx) => {
                const segLen = 0.6 / points.length;
                const targetProgress = 0.18 + (idx + 0.55) * segLen;
                return (
                  <React.Fragment key={pt.id}>
                    <span className="stepper-line" />
                    <button
                      type="button"
                      className={`stepper-btn ${activeStep === idx + 1 ? "active" : ""}`}
                      onClick={() => handleStepperClick(targetProgress)}
                    >
                      <span className="dot-num">0{idx + 2}</span>
                      <span className="dot-text">{pt.title}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
            <div className="stepper-progress-track">
              <div
                className="stepper-progress-indicator"
                id="couture-stepper-fill"
                ref={progressFillRef}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
