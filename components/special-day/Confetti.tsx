"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#FFFFFF", "#E30A17", "#FFD7D9"];
const PARTICLE_COUNT = 160;
const SPAWN_DURATION = 7000;

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  sway: number;
  swaySpeed: number;
  phase: number;
};

function createParticle(width: number, height: number, initial: boolean): Particle {
  return {
    x: Math.random() * width,
    y: initial ? -Math.random() * height * 0.6 : -20 - Math.random() * 60,
    vx: -0.6 + Math.random() * 1.2,
    vy: 1.4 + Math.random() * 3.2,
    width: 5 + Math.random() * 6,
    height: 8 + Math.random() * 8,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: -0.12 + Math.random() * 0.24,
    sway: 0.35 + Math.random() * 1.1,
    swaySpeed: 0.03 + Math.random() * 0.06,
    phase: Math.random() * Math.PI * 2,
  };
}

/** Tam ekran konfeti. 7 saniye sonra yeni parça üretmez, parçalar bitince durur. */
export default function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrame = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles: Array<Particle | null> = Array.from({ length: PARTICLE_COUNT }, () =>
      createParticle(width, height, true),
    );

    const startedAt = performance.now();
    let lastFrame = startedAt;

    const draw = (now: number) => {
      const elapsed = now - startedAt;
      const delta = Math.min((now - lastFrame) / 16.6667, 3);
      lastFrame = now;

      context.clearRect(0, 0, width, height);

      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];
        if (!particle) continue;

        particle.phase += particle.swaySpeed * delta;
        particle.x += (particle.vx + Math.sin(particle.phase) * particle.sway) * delta;
        particle.y += particle.vy * delta;
        particle.rotation += particle.rotationSpeed * delta;

        if (
          particle.y - particle.height > height ||
          particle.x < -60 ||
          particle.x > width + 60
        ) {
          if (elapsed < SPAWN_DURATION) {
            particles[index] = createParticle(width, height, false);
          } else {
            particles[index] = null;
          }
          continue;
        }

        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;
        context.fillRect(
          -particle.width / 2,
          -particle.height / 2,
          particle.width,
          particle.height,
        );
        context.restore();
      }

      if (particles.every((particle) => particle === null)) {
        context.clearRect(0, 0, width, height);
        return;
      }

      animationFrame = window.requestAnimationFrame(draw);
    };

    animationFrame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  );
}
