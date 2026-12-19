"use client";

import React, { useEffect, useRef } from "react";

export default function RoyalCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const tailGroupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run on desktop pointer devices
    if (
      window.matchMedia("(hover: none), (pointer: coarse)").matches ||
      window.innerWidth < 992
    ) {
      return;
    }

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    const tailGroup = tailGroupRef.current;
    if (!dotEl || !ringEl || !tailGroup) return;

    const TAIL_COUNT = 8;
    const tailSizes = [7.2, 6.2, 5.2, 4.4, 3.6, 3.0, 2.4, 1.8];
    const tailOpacities = [0.85, 0.75, 0.65, 0.55, 0.45, 0.35, 0.25, 0.18];

    tailGroup.innerHTML = "";
    const tailEls: { el: HTMLDivElement; radius: number; baseOpacity: number }[] = [];

    for (let t = 0; t < TAIL_COUNT; t++) {
      const tEl = document.createElement("div");
      tEl.className = "custom-cursor-tail";
      const sz = tailSizes[t];
      tEl.style.width = sz + "px";
      tEl.style.height = sz + "px";
      tEl.style.opacity = String(tailOpacities[t]);
      tailGroup.appendChild(tEl);
      tailEls.push({
        el: tEl,
        radius: sz / 2,
        baseOpacity: tailOpacities[t],
      });
    }

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let isVisible = false;
    let rafId: number | null = null;

    const points: { x: number; y: number }[] = [{ x: -100, y: -100 }];
    for (let p = 0; p < TAIL_COUNT; p++) {
      points.push({ x: -100, y: -100 });
    }

    const interactiveSelector =
      'a, button, [role="button"], input[type="submit"], input[type="button"], input[type="reset"], .tf-btn, .btn, .box-icon, .nav-icon-item, .stepper-btn, .couture-hotspot, .card-product, .collection-item, .wg-quantity span, .tf-pin-btn, .btn-whatsapp-order, .dropdown-toggle, .sw-dots, .nav-sw, [data-bs-toggle], [data-bs-dismiss], .cursor-pointer';
    const textInputSelector =
      'input[type="text"], input[type="email"], input[type="password"], input[type="number"], input[type="search"], input[type="tel"], textarea';

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        dotEl.classList.add("cursor-visible");
        ringEl.classList.add("cursor-visible");
        for (let i = 0; i < tailEls.length; i++) {
          tailEls[i].el.classList.add("cursor-visible");
        }
        for (let j = 0; j < points.length; j++) {
          points[j].x = mouseX;
          points[j].y = mouseY;
        }
        ringX = mouseX;
        ringY = mouseY;
      }
      scheduleFrame();
    };

    const onMouseDown = () => {
      dotEl.classList.add("cursor-active");
      ringEl.classList.add("cursor-active");
    };

    const onMouseUp = () => {
      dotEl.classList.remove("cursor-active");
      ringEl.classList.remove("cursor-active");
    };

    const onMouseLeave = () => {
      dotEl.classList.remove("cursor-visible");
      ringEl.classList.remove("cursor-visible");
      for (let i = 0; i < tailEls.length; i++) {
        tailEls[i].el.classList.remove("cursor-visible");
      }
      isVisible = false;
    };

    const onMouseEnter = () => {
      dotEl.classList.add("cursor-visible");
      ringEl.classList.add("cursor-visible");
      for (let i = 0; i < tailEls.length; i++) {
        tailEls[i].el.classList.add("cursor-visible");
      }
      isVisible = true;
      scheduleFrame();
    };

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target === document.body) return;

      if (target.closest && target.closest(textInputSelector)) {
        dotEl.classList.add("cursor-hidden");
        ringEl.classList.add("cursor-hidden");
        for (let i = 0; i < tailEls.length; i++) {
          tailEls[i].el.classList.add("cursor-hidden");
        }
        return;
      }

      if (target.closest && target.closest(interactiveSelector)) {
        dotEl.classList.add("cursor-hover");
        ringEl.classList.add("cursor-hover");
        for (let k = 0; k < tailEls.length; k++) {
          tailEls[k].el.classList.add("cursor-hover");
        }
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target === document.body) return;

      if (target.closest && target.closest(textInputSelector)) {
        dotEl.classList.remove("cursor-hidden");
        ringEl.classList.remove("cursor-hidden");
        for (let i = 0; i < tailEls.length; i++) {
          tailEls[i].el.classList.remove("cursor-hidden");
        }
      }

      const related = e.relatedTarget as HTMLElement | null;
      if (!related || (related.closest && !related.closest(interactiveSelector))) {
        dotEl.classList.remove("cursor-hover");
        ringEl.classList.remove("cursor-hover");
        for (let k = 0; k < tailEls.length; k++) {
          tailEls[k].el.classList.remove("cursor-hover");
        }
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    document.addEventListener("mouseout", onMouseOut, { passive: true });

    function scheduleFrame() {
      if (rafId === null) {
        rafId = requestAnimationFrame(render);
      }
    }

    const render = () => {
      rafId = null;
      if (!isVisible) return;

      // Head smoothly springs towards mouse
      points[0].x += (mouseX - points[0].x) * 0.58;
      points[0].y += (mouseY - points[0].y) * 0.58;
      dotEl.style.transform = `translate3d(${points[0].x - 4.5}px, ${points[0].y - 4.5}px, 0)`;

      let maxDelta = Math.max(
        Math.abs(mouseX - points[0].x),
        Math.abs(mouseY - points[0].y)
      );

      // Trailing snake segments follow their predecessor
      for (let i = 1; i <= TAIL_COUNT; i++) {
        const leader = points[i - 1];
        const current = points[i];

        current.x += (leader.x - current.x) * 0.38;
        current.y += (leader.y - current.y) * 0.38;

        maxDelta = Math.max(
          maxDelta,
          Math.abs(leader.x - current.x),
          Math.abs(leader.y - current.y)
        );

        const item = tailEls[i - 1];
        if (item) {
          item.el.style.transform = `translate3d(${current.x - item.radius}px, ${current.y - item.radius}px, 0)`;
        }
      }

      // Outer rounded border ring follows head with smooth momentum
      ringX += (points[0].x - ringX) * 0.22;
      ringY += (points[0].y - ringY) * 0.22;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;

      maxDelta = Math.max(
        maxDelta,
        Math.abs(points[0].x - ringX),
        Math.abs(points[0].y - ringY)
      );

      if (maxDelta > 0.1) {
        scheduleFrame();
      }
    };

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, []);

  return (
    <>
      <div id="custom-cursor-dot" ref={dotRef} className="custom-cursor-dot">
        <div className="custom-cursor-dot-inner" />
      </div>
      <div id="custom-cursor-tail-group" ref={tailGroupRef} />
      <div id="custom-cursor-ring" ref={ringRef} className="custom-cursor-ring">
        <div className="custom-cursor-ring-inner" />
      </div>
    </>
  );
}
