"use client";

import type { CSSProperties } from "react";
import PlaneSilhouette from "@/components/PlaneSilhouette";

/** Deterministik sözde rastgele üretici (LCG) — sunucu ve tarayıcı aynı yıldızları üretir. */
function createRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

type Star = {
  left: number;
  top: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
};

const STARS: Star[] = (() => {
  const random = createRandom(7);
  return Array.from({ length: 40 }, () => {
    const duration = 4 + random() * 5;
    return {
      left: random() * 100,
      top: random() * 35,
      size: 1 + random(),
      opacity: 0.25 + random() * 0.55,
      duration,
      delay: -random() * duration,
    };
  });
})();

type Cloud = {
  top: string;
  left: string;
  width: string;
  height: string;
  color: string;
  duration: number;
};

const CLOUDS: Cloud[] = [
  { top: "48%", left: "-15vw", width: "100vw", height: "18vh", color: "rgba(255,170,140,.35)", duration: 90 },
  { top: "63%", left: "-5vw", width: "110vw", height: "22vh", color: "rgba(190,110,160,.30)", duration: 120 },
  { top: "78%", left: "10vw", width: "80vw", height: "14vh", color: "rgba(255,210,170,.28)", duration: 150 },
];

type Plane = {
  width: number;
  top: string;
  duration: number;
  delay: number;
  className: string;
};

const PLANES: Plane[] = [
  { width: 84, top: "18%", duration: 38, delay: 0, className: "ks-plane-1" },
  { width: 56, top: "30%", duration: 52, delay: -18, className: "ks-plane-2" },
  { width: 36, top: "12%", duration: 70, delay: -40, className: "ks-plane-3" },
];

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export default function SkyBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Gradyan gök */}
      <div
        className="ks-sky-breathe absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 60% at 70% 100%, rgba(255,190,120,.55) 0%, rgba(255,190,120,0) 60%), linear-gradient(180deg, #120E2E 0%, #2A1B54 22%, #5B2C6F 42%, #A63E66 60%, #D9663A 82%, #F2A86E 100%)",
        }}
      />

      {/* Güneş */}
      <div
        className="absolute rounded-full"
        style={{
          width: "32vmin",
          height: "32vmin",
          right: "12vw",
          bottom: "-10vmin",
          background: "radial-gradient(circle, #FFE3B0 0%, #FFB36B 45%, rgba(255,140,80,0) 70%)",
          filter: "blur(2px)",
          opacity: 0.7,
        }}
      />

      {/* Yıldızlar */}
      {STARS.map((star, index) => (
        <span
          key={index}
          className="ks-star"
          style={
            {
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              "--star-opacity": star.opacity,
              "--star-duration": `${star.duration}s`,
              "--star-delay": `${star.delay}s`,
            } as CSSProperties
          }
        />
      ))}

      {/* Bulut bantları */}
      {CLOUDS.map((cloud, index) => (
        <div
          key={index}
          className="ks-cloud"
          style={
            {
              top: cloud.top,
              left: cloud.left,
              width: cloud.width,
              height: cloud.height,
              background: cloud.color,
              "--cloud-duration": `${cloud.duration}s`,
            } as CSSProperties
          }
        />
      ))}

      {/* Kontrast karartma katmanı */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(18,14,46,0) 0%, rgba(18,14,46,.10) 35%, rgba(18,14,46,.42) 70%, rgba(18,14,46,.58) 100%)",
        }}
      />

      {/* Uçak siluetleri ve izleri */}
      {PLANES.map((plane, index) => (
        <div
          key={index}
          className={`ks-plane ${plane.className}`}
          style={
            {
              top: plane.top,
              width: `${plane.width}px`,
              "--plane-duration": `${plane.duration}s`,
              "--plane-delay": `${plane.delay}s`,
            } as CSSProperties
          }
        >
          <span className="ks-contrail" />
          <PlaneSilhouette width={plane.width} />
        </div>
      ))}

      {/* Gren */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: GRAIN,
          opacity: 0.06,
          mixBlendMode: "overlay",
        }}
      />
    </div>
  );
}
