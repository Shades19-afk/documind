"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function useVisibleArtwork() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-paused", !entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return ref;
}

export function LivingLibrary() {
  const pathname = usePathname();
  const params = useSearchParams();
  const area = pathname === "/documents" ? (params.has("id") ? "reading" : "library")
    : pathname === "/dashboard" ? "desk" : pathname.startsWith("/auth") ? "auth" : "marketing";
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = layer.current;
    if (!element) return;
    const media = matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    function move(e: PointerEvent) {
      if (!media.matches || area === "reading" || area === "library") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        element?.style.setProperty("--drift-x", `${(e.clientX / innerWidth - .5) * 12}px`);
        element?.style.setProperty("--drift-y", `${(e.clientY / innerHeight - .5) * 12}px`);
      });
    }
    function visibility() {
      element?.toggleAttribute("data-paused", document.hidden);
      document.documentElement.toggleAttribute("data-page-hidden", document.hidden);
    }
    visibility();
    document.addEventListener("visibilitychange", visibility);
    function syncPointerListener() {
      window.removeEventListener("pointermove", move);
      if (media.matches && area !== "reading" && area !== "library") {
        window.addEventListener("pointermove", move, { passive: true });
      } else {
        cancelAnimationFrame(frame);
        element?.style.removeProperty("--drift-x");
        element?.style.removeProperty("--drift-y");
      }
    }
    syncPointerListener();
    media.addEventListener("change", syncPointerListener);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", syncPointerListener);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pointermove", move);
    };
  }, [area]);
  return (
    <div ref={layer} className="living-library" data-area={area} aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="library-contours" fill="none" stroke="currentColor">
        <g className="contour-flow">{Array.from({ length: 19 }, (_, i) => (
          <path key={i} transform={`translate(${i * 13} ${i * -14})`} d="M920 -90C780 65 1225 30 1140 210S1330 385 1510 335 M-210 680C70 430 150 850 365 720S485 960 80 1020" />
        ))}</g>
        <g transform="translate(1240 660) rotate(-12)">
          <path d="M0 120Q34 55 35 0M17 85Q-18 72-24 40Q10 43 25 67M30 55Q65 50 72 18Q44 17 30 55M8 104Q-25 100-35 76Q-4 74 17 85" />
          <text x="-30" y="150" fontFamily="Georgia" fontSize="18" fill="currentColor" stroke="none" fontStyle="italic">field notes</text>
        </g>
        <path d="M35 155Q92 121 142 145M42 162Q79 151 101 154" strokeWidth="2" />
        <g opacity=".7" strokeWidth="1.3">
          <path d="M62 65l9-2m16 110 5 8m59-118 6 2m120 714 9 5m-148 47 5-7m1138-380 10-4m60-42 4 8m-21 99 11 6" />
          <text x="70" y="215" fill="currentColor" stroke="none" fontFamily="Georgia" fontSize="16" fontStyle="italic" transform="rotate(-9 70 215)">folio</text>
        </g>
      </svg>
    </div>
  );
}

export function DeskIllustration() {
  const ref = useVisibleArtwork();
  return <svg ref={ref} className="desk-art" aria-hidden="true" viewBox="0 0 320 155" fill="none" stroke="var(--foreground)" strokeWidth="1.3" strokeLinejoin="round">
    <ellipse cx="160" cy="138" rx="143" ry="8" fill="currentColor" opacity=".06" stroke="none" />
    <g transform="translate(16 83)">
      <path d="M0 28h113v23H0q-9-12 0-23Z" fill="var(--sage)" /><path d="M6 34h101M6 39h101M6 44h101" opacity=".4" />
      <path d="M8 3h113v24H8q-8-12 0-24Z" fill="var(--peach)" /><path d="M14 9h102M14 15h102M14 21h102" opacity=".4" />
      <path d="M87 27v22l8-6 7 6V27" fill="var(--accent)" />
    </g>
    <g transform="translate(95 38) rotate(-8)">
      <path d="M0 8Q35-4 69 13Q106-5 143 8v67q-38-13-74 4Q33 62 0 75Z" fill="var(--card)" />
      <path d="M69 13v66M10 22l47 7M10 34l47 7M10 46l47 7M81 29l50-7M81 41l50-7M81 53l36-5" opacity=".45" />
      <path className="turning-page" d="M69 13Q101-5 143 8L132 66Q96 62 69 79Z" fill="var(--card)" opacity="0" />
      <path d="M42 80 127 6l5 6-85 74-8 4Z" fill="var(--accent)" />
    </g>
    <g transform="translate(250 75)">
      <ellipse cx="21" cy="56" rx="34" ry="5" fill="var(--sand)" />
      <path d="M42 11q25-5 14 17-5 7-15 5" strokeWidth="3" />
      <path d="M0 8h44l-5 36q-17 16-33 0Z" fill="var(--sand)" /><ellipse cx="22" cy="8" rx="22" ry="7" fill="#70503a" />
      <path className="coffee-steam" d="M12-4Q-1-18 14-27T15-48M29-4Q16-18 31-27T32-48" opacity=".55" />
    </g>
  </svg>;
}

export function ProcessingArt({ stage }: { stage: "uploading" | "processing" | "generating" | "completed" }) {
  const ref = useVisibleArtwork();
  return <svg ref={ref} className="processing-art" data-stage={stage} viewBox="0 0 100 72" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M8 51h84l-7 16H15Z" fill="var(--secondary)" />
    <g className="processing-paper"><rect x="25" y="4" width="50" height="52" rx="3" fill="var(--card)" />
      <path className="processing-lines" d="M33 15h27M33 23h34M33 31h29M33 39h34M33 47h20" />
      <path className="processing-highlight" d="M32 31h31" stroke="var(--accent)" strokeWidth="5" opacity=".5" />
    </g>
    {stage === "generating" && <g className="organized-sections" strokeWidth="1.2">
      <rect x="59" y="16" width="34" height="21" rx="2" fill="var(--card)" />
      <rect x="59" y="41" width="34" height="21" rx="2" fill="var(--card)" />
      <path d="M64 22h23m-23 5h15m-15 20h23m-23 5h18" />
    </g>}
    {stage === "completed" && <path className="completion-check" d="m62 47 9 9 19-22" stroke="var(--success)" strokeWidth="4" />}
  </svg>;
}
